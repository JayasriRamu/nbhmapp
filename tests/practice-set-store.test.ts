import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { Client } from '@libsql/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Problem } from '../src/lib/types';

const dbPath = '/tmp/opencode/nbhm-practice-set.db';
const contentDir = join(process.cwd(), 'content', 'problems');
const problems = readdirSync(contentDir)
	.filter((name) => name.startsWith('nbhm-2026-') && name.endsWith('.json'))
	.sort()
	.slice(0, 3)
	.map((name) => JSON.parse(readFileSync(join(contentDir, name), 'utf8')) as Problem);

let db: Client;
let setStore: typeof import('../src/lib/server/practice-set-store');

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
				'practice-set-test'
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
});

afterAll(async () => {
	await db.close();
	for (const suffix of ['', '-wal', '-shm']) {
		rmSync(`${dbPath}${suffix}`, { force: true });
	}
});

describe('practice set store', () => {
	it('saves, lists, loads, and deletes a snapshot in order', async () => {
		const questionIds = problems.map((problem) => problem.id).reverse();
		const saved = await setStore.saveCustomPracticeSet({
			title: 'Smoke set',
			questionIds,
			filters: {
				years: [2026],
				subjects: [],
				topics: [],
				parts: ['Part M', 'Part D'],
				includeSolved: false
			},
			mixMode: 'balanced'
		});
		expect(saved.title).toBe('Smoke set');
		expect(saved.questionIds).toEqual(questionIds);

		const listed = await setStore.listCustomPracticeSets();
		expect(listed.map((set) => set.id)).toContain(saved.id);

		const loaded = await setStore.getCustomPracticeSet(saved.id);
		expect(loaded?.questionIds).toEqual(questionIds);
		const questions = await setStore.getPracticeSetQuestions(loaded!);
		expect(questions.map((question) => question.problemId)).toEqual(questionIds);

		const navigation = await setStore.getPracticeSetNavigation(saved.id, questionIds[1]);
		expect(navigation?.currentPosition).toBe(2);
		expect(navigation?.previous?.problemId).toBe(questionIds[0]);
		expect(navigation?.next?.problemId).toBe(questionIds[2]);

		expect(await setStore.deleteCustomPracticeSet(saved.id)).toBe(true);
		expect(await setStore.getCustomPracticeSet(saved.id)).toBeNull();
		expect(await setStore.deleteCustomPracticeSet(saved.id)).toBe(false);
	});
});

