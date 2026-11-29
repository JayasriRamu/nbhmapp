import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { Client } from '@libsql/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AnswerPayload, PaperResponse, Problem } from '../src/lib/types';

const dbPath = '/tmp/opencode/nbhm-practice-run.db';
const contentDir = join(process.cwd(), 'content', 'problems');
const problems = readdirSync(contentDir)
	.filter((name) => name.startsWith('nbhm-2026-') && name.endsWith('.json'))
	.sort()
	.slice(0, 2)
	.map((name) => JSON.parse(readFileSync(join(contentDir, name), 'utf8')) as Problem);

let db: Client;
let setStore: typeof import('../src/lib/server/practice-set-store');
let runStore: typeof import('../src/lib/server/practice-run-store');

function responseFor(answer: AnswerPayload): PaperResponse {
	switch (answer.type) {
		case 'choice':
			return { optionId: answer.value };
		case 'boolean':
		case 'boolean_pair':
		case 'number':
		case 'multi_choice':
		case 'text':
		case 'expression':
		case 'set':
			return { value: answer.value };
		case 'proof':
			return { value: 'A written proof.' };
	}
}

function masterstroke(problem: Problem) {
	const level = problem.levels.find((entry) => entry.level === 4);
	if (!level || level.level !== 4) throw new Error(`${problem.id} has no masterstroke.`);
	return level;
}

async function progressCount(): Promise<number> {
	const result = await db.execute('SELECT COUNT(*) AS n FROM progress');
	return Number(result.rows[0].n);
}

beforeAll(async () => {
	mkdirSync('/tmp/opencode', { recursive: true });
	for (const suffix of ['', '-wal', '-shm']) {
		rmSync(`${dbPath}${suffix}`, { force: true });
	}

	process.env.TURSO_DATABASE_URL = `file:${dbPath}`;
	process.env.TURSO_AUTH_TOKEN = '';

	const { getDb } = await import('../src/lib/server/db');
	db = getDb();
	const migrations = readdirSync(join(process.cwd(), 'db', 'migrations'))
		.filter((name) => name.endsWith('.sql'))
		.sort();
	for (const migration of migrations) {
		await db.executeMultiple(
			readFileSync(join(process.cwd(), 'db', 'migrations', migration), 'utf8')
		);
	}

	for (const problem of problems) {
		await db.execute({
			sql: `
				INSERT INTO problems (
					id, schema_version, exam, year, number, topic, source_type,
					is_real_past_paper, source_attribution, difficulty, title, blurb_md,
					payload_json, content_hash
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			`,
			args: [
				problem.id,
				problem.schema_version,
				problem.meta.exam,
				problem.meta.year,
				problem.meta.number,
				problem.meta.topic,
				problem.meta.source_type,
				problem.meta.is_real_past_paper ? 1 : 0,
				problem.meta.source_attribution,
				problem.meta.difficulty,
				problem.card.title,
				problem.card.blurb_md,
				JSON.stringify(problem),
				'practice-run-test'
			]
		});
		for (const level of problem.levels) {
			const levelId = `${problem.id}:${level.level}`;
			await db.execute({
				sql: `
					INSERT INTO ladder_levels (id, problem_id, level, kind, label, payload_json)
					VALUES (?, ?, ?, ?, ?, ?)
				`,
				args: [levelId, problem.id, level.level, level.kind, level.label, JSON.stringify(level)]
			});
			await db.execute({
				sql: 'INSERT INTO progress (level_id, status) VALUES (?, ?)',
				args: [levelId, level.level === 0 ? 'available' : 'locked']
			});
		}
	}

	setStore = await import('../src/lib/server/practice-set-store');
	runStore = await import('../src/lib/server/practice-run-store');
});

afterAll(async () => {
	await db.close();
	for (const suffix of ['', '-wal', '-shm']) {
		rmSync(`${dbPath}${suffix}`, { force: true });
	}
});

describe('practice run store', () => {
	it('starts, autosaves, submits, and reviews a final-only run', async () => {
		const set = await setStore.saveCustomPracticeSet({
			title: 'Timed smoke set',
			questionIds: problems.map((problem) => problem.id),
			filters: {
				years: [2026],
				subjects: [],
				topics: [],
				parts: ['Part M'],
				includeSolved: false
			},
			mixMode: 'balanced'
		});

		const runId = await runStore.startPracticeRun(set.id, false, 60);
		expect(runId).toBeTruthy();
		const first = await runStore.getPracticeRun(runId!);
		expect(first?.questions).toHaveLength(problems.length);
		expect(first?.questions.every((question) => question.level === 4)).toBe(true);
		expect(first?.includeWarmups).toBe(false);
		for (const question of first?.questions ?? []) {
			expect(question).not.toHaveProperty('correctAnswer');
			expect(question).not.toHaveProperty('explanationMd');
			expect(question).not.toHaveProperty('response');
		}

		expect(await runStore.startPracticeRun(set.id, false, 60)).toBe(runId);
		const active = await runStore.getActivePracticeRun(set.id);
		expect(active?.id).toBe(runId);
		expect(active?.expired).toBe(false);

		const beforeProgress = await progressCount();
		const itemId = `${problems[0].id}@4`;
		const saved = await runStore.savePracticeRunAnswers(runId!, {
			[itemId]: responseFor(masterstroke(problems[0]).answer),
			'not-a-run-item': { value: 'ignore me' }
		});
		expect(saved).toEqual({ [itemId]: responseFor(masterstroke(problems[0]).answer) });

		const result = await runStore.submitPracticeRun(runId!);
		expect(result).not.toBeNull();
		expect(result?.total).toBe(problems.length);
		expect(result?.attempted).toBe(1);
		expect(result?.correct).toBe(1);
		expect(result?.byLevel).toHaveLength(1);
		expect(result?.byLevel[0]).toMatchObject({ level: 4, total: problems.length });
		expect(result?.review).toHaveLength(problems.length);
		expect(result?.review[0]?.isCorrect).toBe(true);
		expect(result?.review[1]?.isCorrect).toBe(false);
		expect(JSON.stringify(result)).not.toContain('"mScore"');
		expect(JSON.stringify(result)).not.toContain('"dScore"');
		expect(await progressCount()).toBe(beforeProgress);

		const submitted = await runStore.getPracticeRun(runId!);
		expect(submitted?.status).toBe('submitted');
		expect(await runStore.getPracticeRunResult(runId!)).toMatchObject({
			runId,
			correct: 1,
			attempted: 1
		});
	});

	it('can start a warmup run, excludes the Door, and discards it', async () => {
		const sets = await setStore.listCustomPracticeSets();
		const set = sets[0];
		if (!set) throw new Error('Missing practice set.');

		const runId = await runStore.startPracticeRun(set.id, true, 90);
		expect(runId).toBeTruthy();
		const session = await runStore.getPracticeRun(runId!);
		expect(session?.includeWarmups).toBe(true);
		expect(session?.questions).toHaveLength(problems.length * 4);
		expect(new Set(session?.questions.map((question) => question.level))).toEqual(
			new Set([1, 2, 3, 4])
		);

		const active = await runStore.getActivePracticeRun(set.id);
		expect(active?.id).toBe(runId);
		expect(await runStore.discardPracticeRun(runId!)).toBe(true);
		expect(await runStore.getActivePracticeRun(set.id)).toBeNull();
		expect(await runStore.discardPracticeRun(runId!)).toBe(false);
	});

	it('submits an expired active run before opening a fresh one', async () => {
		const sets = await setStore.listCustomPracticeSets();
		const set = sets[0];
		if (!set) throw new Error('Missing practice set.');

		const oldRunId = await runStore.startPracticeRun(set.id, false, 60);
		if (!oldRunId) throw new Error('Could not start the old run.');
		await db.execute({
			sql: 'UPDATE practice_runs SET expires_at = ? WHERE id = ?',
			args: [new Date(Date.now() - 1000).toISOString(), oldRunId]
		});

		const newRunId = await runStore.startPracticeRun(set.id, false, 60);
		expect(newRunId).toBeTruthy();
		expect(newRunId).not.toBe(oldRunId);
		expect((await runStore.getPracticeRun(oldRunId))?.status).toBe('submitted');
		expect(await runStore.getPracticeRunResult(oldRunId)).not.toBeNull();
	});

	it('keeps a completed result readable after the set is deleted', async () => {
		const sets = await setStore.listCustomPracticeSets();
		const set = sets[0];
		if (!set) throw new Error('Missing practice set.');
		const runId = await runStore.startPracticeRun(set.id, false, 30);
		if (!runId) throw new Error('Could not start the run.');
		const result = await runStore.submitPracticeRun(runId);
		expect(result).not.toBeNull();

		expect(await setStore.deleteCustomPracticeSet(set.id)).toBe(true);
		expect(await runStore.getPracticeRunResult(runId)).toMatchObject({ runId, total: 2 });
		expect((await runStore.getPracticeRun(runId))?.questions).toHaveLength(2);
	});
});
