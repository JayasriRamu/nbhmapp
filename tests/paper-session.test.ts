import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { Client } from '@libsql/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { PaperAnswerMap, Problem } from '../src/lib/types';

const dbPath = '/tmp/opencode/nbhm-paper-session.db';
const contentDir = join(process.cwd(), 'content', 'problems');
const archive = readdirSync(contentDir)
	.filter((name) => name.startsWith('nbhm-2025-') && name.endsWith('.json'))
	.sort()
	.map((name) => JSON.parse(readFileSync(join(contentDir, name), 'utf8')) as Problem);

let db: Client;
let paperStore: typeof import('../src/lib/server/paper-store');

async function tableCounts(): Promise<Record<string, number>> {
	const counts: Record<string, number> = {};
	for (const table of ['attempts', 'progress', 'portfolio_entries', 'angle_progress']) {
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
				'paper-session-test'
			]
		});
	}

	paperStore = await import('../src/lib/server/paper-store');
});

afterAll(async () => {
	await db.close();
	for (const suffix of ['', '-wal', '-shm']) {
		rmSync(`${dbPath}${suffix}`, { force: true });
	}
});

describe('paper sessions', () => {
	it('serves 40 ordered questions without answer keys', async () => {
		const paper = await paperStore.getPublicPaper('nbhm-2025');
		expect(paper).not.toBeNull();
		expect(paper?.questions.map((question) => question.number)).toEqual(
			Array.from({ length: 40 }, (_, index) => index + 1)
		);

		const serialized = JSON.stringify(paper);
		expect(serialized).not.toContain('official_answer_md');
		expect(serialized).not.toContain('reveal_md');
		expect(serialized).not.toContain('correctAnswer');
		for (const question of paper?.questions ?? []) {
			expect(question).not.toHaveProperty('correctAnswer');
			expect(question).not.toHaveProperty('officialAnswerMd');
			expect(question).not.toHaveProperty('explanationMd');
		}
	});

	it('resumes an open session and keeps the timer on the server', async () => {
		const first = await paperStore.startPaperSession('nbhm-2025');
		const second = await paperStore.startPaperSession('nbhm-2025');
		expect(first).toBeTruthy();
		expect(second).toBe(first);

		const session = await paperStore.getPaperSession(first as string);
		expect(session?.status).toBe('active');
		expect(session?.questions).toHaveLength(40);
		expect(session?.questions[0]?.title).toBe('');
		expect(session?.questions[0]?.topic).toBe('');
		expect(session?.remainingSeconds).toBeGreaterThan(0);
		expect(JSON.stringify(session)).not.toContain('official_answer_md');
		expect(JSON.stringify(session)).not.toContain('reveal_md');
	});

	it('autosaves only known questions and marks the score without touching ladder state', async () => {
		const before = await tableCounts();
		const sessionId = await paperStore.startPaperSession('nbhm-2025');
		if (!sessionId) throw new Error('Could not open a session.');

		const q1 = 'nbhm-2025-q01-function-metric-cauchy';
		const q21 = 'nbhm-2025-q21-ode-pair';
		const saved = await paperStore.savePaperAnswers(sessionId, {
			[q1]: { value: ['b', 'c'] },
			[q21]: { value: [true, false] },
			'not-a-paper-question': { value: 'ignore me' }
		} as PaperAnswerMap);
		expect(saved).toEqual({
			[q1]: { value: ['b', 'c'] },
			[q21]: { value: [true, false] }
		});

		const result = await paperStore.submitPaperSession(sessionId);
		expect(result).not.toBeNull();
		expect(result?.mScore).toBe(4);
		expect(result?.dScore).toBe(4);
		expect(result?.sections.find((section) => section.id === 'm1')).toMatchObject({
			marks: 4,
			attempted: 1,
			correct: 1
		});
		expect(result?.sections.find((section) => section.id === 'm2')).toMatchObject({
			marks: 0,
			attempted: 1,
			correct: 0
		});
		const q21Review = result?.review.find((item) => item.number === 21);
		expect(q21Review?.assertionResults?.map((entry) => entry.marks)).toEqual([2, -2]);

		const after = await tableCounts();
		expect(after).toEqual(before);
		const submitted = await paperStore.getPaperSession(sessionId);
		expect(submitted?.status).toBe('submitted');
	});
});
