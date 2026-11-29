import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { Client } from '@libsql/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Problem } from '../src/lib/types';

const dbPath = '/tmp/opencode/nbhm-paper-plan.db';
const contentDir = join(process.cwd(), 'content', 'problems');
const archive = readdirSync(contentDir)
	.filter((name) => name.startsWith('nbhm-2025-') && name.endsWith('.json'))
	.sort()
	.map((name) => JSON.parse(readFileSync(join(contentDir, name), 'utf8')) as Problem);

let db: Client;
let planStore: typeof import('../src/lib/server/paper-plan-store');

async function ladderCounts(): Promise<Record<string, number>> {
	const counts: Record<string, number> = {};
	for (const table of ['attempts', 'progress', 'portfolio_entries', 'angle_progress', 'paper_sessions']) {
		const result = await db.execute(`SELECT COUNT(*) AS n FROM ${table}`);
		counts[table] = Number(result.rows[0].n);
	}
	return counts;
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

	for (const problem of archive) {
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
				'paper-plan-test'
			]
		});
	}

	planStore = await import('../src/lib/server/paper-plan-store');
});

afterAll(async () => {
	await db.close();
	for (const suffix of ['', '-wal', '-shm']) {
		rmSync(`${dbPath}${suffix}`, { force: true });
	}
});

describe('paper plan store', () => {
	it('serves two warm public questions without answers or feedback', async () => {
		const topics = await planStore.getPaperPlanCheckTopics('nbhm-2025', ['real-analysis']);
		expect(topics).toHaveLength(1);
		expect(topics?.[0].questions).toHaveLength(2);
		expect(topics?.[0].questions.map((question) => question.level)).toEqual([1, 2]);
		expect(topics?.[0].questions[0].input).toBe('boolean');
		expect(topics?.[0].questions[1].input).toBe('choice');

		const serialized = JSON.stringify(topics);
		expect(serialized).not.toContain('correctAnswer');
		expect(serialized).not.toContain('officialAnswerMd');
		expect(serialized).not.toContain('explanationMd');
		expect(serialized).not.toContain('"answer"');
		for (const topic of topics ?? []) {
			for (const question of topic.questions) {
				expect(question).not.toHaveProperty('answer');
				expect(question).not.toHaveProperty('feedback');
				expect(question).not.toHaveProperty('reveal_md');
			}
		}
	});

	it('grades a pulse-check response without touching ladder state', async () => {
		const before = await ladderCounts();
		const right = await planStore.gradePaperPlanCheck(
			'nbhm-2025',
			'nbhm-2025-q01-function-metric-cauchy',
			1,
			{ value: true }
		);
		expect(right?.isCorrect).toBe(true);
		expect(right?.feedback.validation).toContain('convergence');
		expect(right).not.toHaveProperty('correctAnswer');

		const wrong = await planStore.gradePaperPlanCheck(
			'nbhm-2025',
			'nbhm-2025-q01-function-metric-cauchy',
			2,
			{ optionId: 'b' }
		);
		expect(wrong?.isCorrect).toBe(false);
		expect(wrong?.feedback.refinement).toBeTruthy();
		expect(wrong).not.toHaveProperty('correctAnswer');
		expect(await ladderCounts()).toEqual(before);
	});

	it('saves one active plan, marks a session, and starts over cleanly', async () => {
		const input = planStore.normalizePaperPlanInput({
			days: 7,
			pace: 'steady',
			strongTopics: ['real-analysis'],
			checks: [{ topic: 'real-analysis', outcome: 'gentle', correct: 0, total: 2 }],
			targetMScore: 80
		});
		expect(input).not.toBeNull();
		const saved = await planStore.savePaperPlan('nbhm-2025', input!);
		expect(saved?.plan.sessions).toHaveLength(7);
		expect(saved?.plan.sessions.at(-1)?.kind).toBe('test');
		expect(saved?.plan.targetMScore).toBe(80);
		expect(saved?.plan.readiness?.targetMScore).toBe(80);
		expect(saved?.completedSessions).toEqual([]);

		const summary = await planStore.getPaperPlanSummary('nbhm-2025');
		expect(summary?.nextSession?.index).toBe(1);
		expect(summary?.plan.readiness?.targetMScore).toBe(80);

		const marked = await planStore.markPaperPlanSession('nbhm-2025', 1, true);
		expect(marked?.completedSessions).toEqual([1]);
		expect((await planStore.getPaperPlanSummary('nbhm-2025'))?.nextSession?.index).toBe(2);

		expect(await planStore.deletePaperPlan('nbhm-2025')).toBe(true);
		expect(await planStore.getPaperPlanRecord('nbhm-2025')).toBeNull();
	});

	it('falls back to the default target for plans saved before readiness existed', async () => {
		const input = planStore.normalizePaperPlanInput({
			days: 3,
			pace: 'light',
			strongTopics: ['real-analysis'],
			checks: [{ topic: 'real-analysis', outcome: 'solid', correct: 2, total: 2 }]
		});
		const saved = await planStore.savePaperPlan('nbhm-2025', input!);
		expect(saved).not.toBeNull();

		const legacy = JSON.parse(JSON.stringify(saved!.plan)) as Record<string, unknown>;
		delete legacy.targetMScore;
		delete legacy.readiness;
		await db.execute({
			sql: 'UPDATE paper_plans SET plan_json = ? WHERE paper_id = ?',
			args: [JSON.stringify(legacy), 'nbhm-2025']
		});

		const summary = await planStore.getPaperPlanSummary('nbhm-2025');
		expect(summary?.plan.targetMScore).toBe(64);
		expect(summary?.plan.readiness?.targetMScore).toBe(64);
		await planStore.deletePaperPlan('nbhm-2025');
	});
});
