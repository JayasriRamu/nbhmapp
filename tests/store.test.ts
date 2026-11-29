import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { Client } from '@libsql/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Prerequisite, Problem } from '../src/lib/types';

const dbPath = '/tmp/opencode/nbhm-integration.db';
const baseProblem = JSON.parse(
	readFileSync(
		join(process.cwd(), 'content', 'problems', 'placeholder-01-real-analysis.json'),
		'utf8'
	)
) as Problem;
const archiveProblem = JSON.parse(
	readFileSync(
		join(process.cwd(), 'content', 'problems', 'nbhm-2025-q31-covering-spaces.json'),
		'utf8'
	)
) as Problem;
const proofProblem = JSON.parse(
	readFileSync(
		join(process.cwd(), 'content', 'problems', 'placeholder-06-proof-workshop.json'),
		'utf8'
	)
) as Problem;
const maximumPrerequisite = (
	JSON.parse(
		readFileSync(join(process.cwd(), 'content', 'prerequisites.json'), 'utf8')
	) as { prerequisites: Prerequisite[] }
).prerequisites.find((entry) => entry.id === 'maximum-vs-supremum');
// Exercise the practice gate on the fixture database without changing the
// production placeholder's provenance.
const problem: Problem = {
	...baseProblem,
	levels: baseProblem.levels.map((level) =>
		level.level === 1 && maximumPrerequisite
			? ({ ...level, prerequisite: maximumPrerequisite } as Problem['levels'][number])
			: level
	),
	meta: { ...baseProblem.meta, verification: archiveProblem.meta.verification },
	related_questions: archiveProblem.related_questions,
	angles: archiveProblem.angles,
	next_stage: archiveProblem.next_stage
};
const shortcutId = `${problem.id}-shortcut`;

let db: Client;
let store: typeof import('../src/lib/server/store');

beforeAll(async () => {
	mkdirSync('/tmp/opencode', { recursive: true });
	for (const suffix of ['', '-wal', '-shm']) {
		rmSync(`${dbPath}${suffix}`, { force: true });
	}

	process.env.TURSO_DATABASE_URL = `file:${dbPath}`;
	process.env.TURSO_AUTH_TOKEN = '';
	process.env.PROOF_DIR = '/tmp/opencode/nbhm-proofs';
	rmSync(process.env.PROOF_DIR, { recursive: true, force: true });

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
			'integration-test'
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

	const shortcutProblem = { ...problem, id: shortcutId };
	await db.execute({
		sql: `
			INSERT INTO problems (
				id, schema_version, exam, year, number, topic, source_type,
				is_real_past_paper, source_attribution, difficulty, title, blurb_md,
				payload_json, content_hash
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`,
		args: [
			shortcutId,
			shortcutProblem.schema_version,
			shortcutProblem.meta.exam,
			shortcutProblem.meta.year,
			shortcutProblem.meta.number,
			shortcutProblem.meta.topic,
			shortcutProblem.meta.source_type,
			shortcutProblem.meta.is_real_past_paper ? 1 : 0,
			shortcutProblem.meta.source_attribution,
			shortcutProblem.meta.difficulty,
			shortcutProblem.card.title,
			shortcutProblem.card.blurb_md,
			JSON.stringify(shortcutProblem),
			'integration-test-shortcut'
		]
	});

	for (const level of shortcutProblem.levels) {
		const levelId = `${shortcutId}:${level.level}`;
		await db.execute({
			sql: `
				INSERT INTO ladder_levels (id, problem_id, level, kind, label, payload_json)
				VALUES (?, ?, ?, ?, ?, ?)
			`,
			args: [levelId, shortcutId, level.level, level.kind, level.label, JSON.stringify(level)]
		});
		await db.execute({
			sql: 'INSERT INTO progress (level_id, status) VALUES (?, ?)',
			args: [levelId, level.level === 0 ? 'available' : 'locked']
		});
	}

	await db.execute({
		sql: `
			INSERT INTO problems (
				id, schema_version, exam, year, number, topic, source_type,
				is_real_past_paper, source_attribution, difficulty, title, blurb_md,
				payload_json, content_hash
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`,
		args: [
			proofProblem.id,
			proofProblem.schema_version,
			proofProblem.meta.exam,
			proofProblem.meta.year,
			proofProblem.meta.number,
			proofProblem.meta.topic,
			proofProblem.meta.source_type,
			proofProblem.meta.is_real_past_paper ? 1 : 0,
			proofProblem.meta.source_attribution,
			proofProblem.meta.difficulty,
			proofProblem.card.title,
			proofProblem.card.blurb_md,
			JSON.stringify(proofProblem),
			'integration-test-proof'
		]
	});

	for (const level of proofProblem.levels) {
		const levelId = `${proofProblem.id}:${level.level}`;
		await db.execute({
			sql: `
				INSERT INTO ladder_levels (id, problem_id, level, kind, label, payload_json)
				VALUES (?, ?, ?, ?, ?, ?)
			`,
			args: [levelId, proofProblem.id, level.level, level.kind, level.label, JSON.stringify(level)]
		});
		await db.execute({
			sql: 'INSERT INTO progress (level_id, status) VALUES (?, ?)',
			args: [levelId, level.level === 0 ? 'available' : 'locked']
		});
	}

	store = await import('../src/lib/server/store');
});

afterAll(async () => {
	await db?.close();
	rmSync('/tmp/opencode/nbhm-proofs', { recursive: true, force: true });
});

describe('database-backed ladder', () => {
	it('opens only the bridge at the start', async () => {
		const loaded = await store.getProblemWithProgress(problem.id);
		expect(loaded).not.toBeNull();
		expect(loaded?.progress.map((entry) => entry.status)).toEqual([
			'available',
			'locked',
			'locked',
			'locked',
			'locked'
		]);
	});

	it('clears the bridge and opens all three warmup branches', async () => {
		const result = await store.recordAttempt(`${problem.id}:0`, { optionId: 'visual' });
		expect(result?.isCorrect).toBe(true);
		expect(result?.nextLevel).toBe(1);
		expect(result?.nextScene).toBeUndefined();
		expect(result?.progress.map((entry) => entry.status)).toEqual([
			'cleared',
			'available',
			'available',
			'available',
			'locked'
		]);
	});

	it('keeps a miss open, gently, then accepts the next attempt', async () => {
		const miss = await store.recordAttempt(`${problem.id}:1`, { value: true });
		expect(miss?.isCorrect).toBe(false);
		expect(miss?.feedback.refinement).toBeTruthy();
		expect(miss?.progress[1].status).toBe('available');
		expect(miss?.progress[1].attempts_count).toBe(1);
		expect(miss?.nextScene).toBeUndefined();
		// A miss at any rung opens the same concept-specific next stage.
		expect(miss?.practiceSet?.questions).toHaveLength(3);
		expect(miss?.practiceSet?.angle?.id).toBe(archiveProblem.next_stage?.angle_id);
		expect(miss?.practiceSet?.angle?.finish.prompt_md).toBeTruthy();

		const hit = await store.recordAttempt(`${problem.id}:1`, { value: false });
		expect(hit?.isCorrect).toBe(true);
		expect(hit?.nextLevel).toBe(2);
		expect(hit?.progress[1].status).toBe('cleared');
		expect(hit?.progress[2].status).toBe('available');
		expect(hit?.progress[3].status).toBe('available');
		expect(hit?.progress[4].status).toBe('locked');
	});

	it('records reflections against a masterstroke', async () => {
		await store.saveReflection(problem.id, 'The ceiling is not the top step.');
		const entries = await store.getPortfolio();
		expect(entries).toHaveLength(1);
		expect(entries[0].reflection).toBe('The ceiling is not the top step.');
	});

	it('sends no answer key, feedback, support or reveal to the client', async () => {
		const publicProblem = await store.getPublicProblem(problem.id);
		expect(publicProblem).not.toBeNull();
		expect(publicProblem?.meta.leanVerification).toBe('partial');

		const serialized = JSON.stringify(publicProblem);
		expect(serialized).not.toMatch(/"answer"/);
		expect(serialized).not.toMatch(/"feedback"/);
		expect(serialized).not.toMatch(/"support_md"/);
		expect(serialized).not.toMatch(/"reveal_md"/);
		expect(serialized).not.toMatch(/"portfolio_prompt_md"/);
		expect(serialized).not.toMatch(/source_attribution/);
		expect(serialized).not.toMatch(/is_real_past_paper/);
		expect(serialized).not.toMatch(/NBHM/i);
		expect(serialized).not.toMatch(/verification/);
		expect(serialized).not.toMatch(/related_questions/);
		expect(serialized).not.toMatch(/Lean theorem/);

		// The practice answer keys are gated separately, behind the finale.
		expect(await store.getVerifiedPractice(problem.id)).toBeNull();
	});

	it('checks optional prerequisite probes without changing progress or leaking keys', async () => {
		const before = await store.getProblemWithProgress(problem.id);
		const hit = await store.checkPrerequisiteProbe(problem.id, 1, 'supremum-of-tail', {
			optionId: 'c'
		});
		expect(hit?.isCorrect).toBe(true);
		expect(hit?.explanation_md).toContain('least upper bound');

		const miss = await store.checkPrerequisiteProbe(problem.id, 1, 'supremum-of-tail', {
			optionId: 'b'
		});
		expect(miss?.isCorrect).toBe(false);
		const after = await store.getProblemWithProgress(problem.id);
		expect(after?.progress).toEqual(before?.progress);

		const publicProblem = await store.getPublicProblem(problem.id);
		const level1 = publicProblem?.levels[1];
		expect(
			level1 && 'prerequisite' in level1 ? level1.prerequisite?.id : undefined
		).toBe('maximum-vs-supremum');
		const serialized = JSON.stringify(publicProblem);
		expect(serialized).not.toMatch(/explanation_md/);
		expect(serialized).not.toMatch(/"answer"/);
	});

	it('publishes the proof workspace limits without the rubric or key', async () => {
		const publicProof = await store.getPublicProblem(proofProblem.id);
		expect(publicProof).not.toBeNull();
		const finale = publicProof?.levels[4];
		expect(finale?.kind).toBe('proof');
		expect(finale && 'proof' in finale ? finale.proof.max_bytes : 0).toBe(10 * 1024 * 1024);
		const serialized = JSON.stringify(publicProof);
		expect(serialized).not.toMatch(/rubric_md/);
		expect(serialized).not.toMatch(/key_md/);
		expect(serialized).not.toMatch(/"answer"/);
	});

	it('opens the finale from the ready door while leaving the warmups open', async () => {
		const result = await store.recordAttempt(`${shortcutId}:0`, { optionId: 'ready' });
		expect(result?.isCorrect).toBe(true);
		expect(result?.shortcut).toBe(true);
		expect(result?.nextLevel).toBe(4);
		expect(result?.progress.map((entry) => entry.status)).toEqual([
			'cleared',
			'available',
			'available',
			'available',
			'available'
		]);
	});

	it('unlocks the finale only after all three warmup branches clear', async () => {
		const second = await store.recordAttempt(`${problem.id}:2`, { optionId: 'b' });
		expect(second?.isCorrect).toBe(true);
		expect(second?.nextLevel).toBe(3);
		expect(second?.progress[4].status).toBe('locked');

		const third = await store.recordAttempt(`${problem.id}:3`, { value: '1' });
		expect(third?.isCorrect).toBe(true);
		expect(third?.nextLevel).toBe(4);
		expect(third?.progress[4].status).toBe('available');
	});

	it('routes a final-problem miss to one angle and keeps the finale open', async () => {
		const miss = await store.recordAttempt(`${problem.id}:4`, { optionId: 'c' });
		expect(miss?.isCorrect).toBe(false);
		expect(miss?.remedy?.level).toBe(2);
		expect(miss?.revelation).toBeUndefined();
		expect(miss?.nextScene).toBeUndefined();
		expect(miss?.progress[4].status).toBe('available');
		expect(miss?.practiceSet?.questions).toHaveLength(3);
		expect(miss?.practiceSet?.angle?.id).toBeTruthy();
		expect(miss?.practiceSet?.angle?.finish.prompt_md).toBeTruthy();

		const practicePayload = JSON.stringify(miss?.practiceSet);
		expect(practicePayload).not.toMatch(/"answer"/);
		expect(practicePayload).not.toMatch(/"explanation_md"/);
		expect(practicePayload).not.toMatch(/"lean_theorem"/);

		const angleId = miss?.practiceSet?.angle?.id;
		expect(angleId).toBeTruthy();
		const angle = archiveProblem.angles?.find((candidate) => candidate.id === angleId);
		expect(angle).toBeDefined();
		const finishResponse =
			angle?.finish.answer.type === 'choice'
				? { optionId: String(angle.finish.answer.value) }
				: angle?.finish.answer.type === 'number'
					? { value: String(angle.finish.answer.value) }
					: { value: '0' };
		const finish = await store.checkAngleFinish(problem.id, angleId!, finishResponse, {
			hintsUsed: 1,
			independentCorrect: 2,
			guidedCorrect: 1
		});
		expect(finish?.isCorrect).toBe(true);
		expect(finish?.summary.finish_correct).toBe(true);
		expect(finish?.summary.hints_used).toBe(1);

		expect(await store.recordAngleRating(problem.id, angleId!, 2)).toBe(true);
		const angleProgress = await store.getAngleProgress(problem.id);
		expect(
			angleProgress.some(
				(row) => row.angleId === angleId && row.rating === 2 && row.finishCorrect
			)
		).toBe(true);

		const hit = await store.recordAttempt(`${problem.id}:4`, { optionId: 'b' });
		expect(hit?.isCorrect).toBe(true);
		expect(hit?.revelation?.body_md).toContain('supremum');
		expect(hit?.revelation?.provenance_md).toContain('Rehearsal');
		expect(hit?.nextScene?.id).toBe(shortcutId);
		expect(hit?.practice?.questions).toHaveLength(9);
		expect(hit?.practice?.angles).toHaveLength(3);
		expect(hit?.practice?.verification?.theorem).toBe(
			'NbhmVerify.nbhm2025_q31_subgroup_count'
		);
	});

	it('reopens a cleared reveal for the phase rail, but never before the finale', async () => {
		const revealed = await store.getProblemReveal(problem.id);
		expect(revealed?.revelation.body_md).toContain('supremum');
		expect(revealed?.portfolioPromptMd).toContain('ceiling');
		expect(revealed?.nextScene?.id).toBe(shortcutId);
		expect(revealed?.practice?.questions).toHaveLength(9);

		expect(await store.getProblemReveal(shortcutId)).toBeNull();
	});

	it('opens the verified practice only after the finale is cleared', async () => {
		const practice = await store.getVerifiedPractice(problem.id);
		expect(practice?.questions).toHaveLength(9);
		expect(practice?.angles).toHaveLength(3);
		expect(practice?.verification?.axioms).toEqual([
			'propext',
			'Classical.choice',
			'Quot.sound'
		]);
	});

	it('moves to a different angle only when one is still untouched', async () => {
		const first = await store.getPracticeSet(problem.id, 4, [], {
			angleId: 'subgroup-count'
		});
		expect(first?.angle?.id).toBe('subgroup-count');
		const second = await store.getPracticeSet(problem.id, 4, [], {
			angleId: 'subgroup-count',
			excludeAngleIds: ['subgroup-count']
		});
		expect(second?.angle?.id).toBe('covering-correspondence');
		expect(
			await store.getPracticeSet(problem.id, 4, [], {
				excludeAngleIds: ['subgroup-count', 'covering-correspondence', 'universal-cover-and-index']
			})
		).toBeNull();
	});

	it('serves a fresh practice set and grades it without leaking keys', async () => {
		const first = await store.getPracticeSet(problem.id, 1);
		expect(first?.questions).toHaveLength(3);
		const excluded = first?.questions.map((question) => question.id) ?? [];
		const second = await store.getPracticeSet(problem.id, 1, excluded);
		expect(second?.questions).toHaveLength(3);
		expect(second?.questions.map((question) => question.id)).not.toEqual(excluded);

		const question = second?.questions[0];
		expect(question).toBeTruthy();
		const result = await store.checkPracticeAnswer(
			problem.id,
			question!.id,
			{ optionId: 'a' },
			1
		);
		expect(result).not.toBeNull();
		expect(result?.questionId).toBe(question!.id);
		expect(typeof result?.isCorrect).toBe('boolean');
		expect(result?.explanation_md).toBeTruthy();

		const numeric = await store.checkPracticeAnswer(
			problem.id,
			'mixed-numeric-subgroup-count',
			{ value: '4' },
			1
		);
		expect(numeric?.isCorrect).toBe(true);
		const multi = await store.checkPracticeAnswer(
			problem.id,
			'mixed-multi-select-subgroups',
			{ value: ['d', 'a', 'c'] },
			1
		);
		expect(multi?.isCorrect).toBe(true);
	});

	it('does not serve practice before a miss', async () => {
		expect(await store.getPracticeSet(problem.id, 2)).toBeNull();
		expect(
			await store.checkPracticeAnswer(problem.id, 'rudin-sup-open-interval', { optionId: 'b' }, 2)
		).toBeNull();
	});

	it('clears a proof level only after the uploaded proof is self-checked', async () => {
		const { createProofSubmission, markProofSelfChecked } = await import(
			'../src/lib/server/proofs'
		);

		const forged = await store.recordAttempt(`${proofProblem.id}:4`, {
			proofId: 'not-a-real-proof',
			proofSelfChecked: true
		});
		expect(forged?.isCorrect).toBe(false);
		expect(forged?.progress[4].status).not.toBe('cleared');

		const file = new File([new Uint8Array([137, 80, 78, 71])], 'proof.png', {
			type: 'image/png'
		});
		const proof = await createProofSubmission(
			`${proofProblem.id}:4`,
			proofProblem.id,
			file,
			'integration test proof'
		);
		expect(proof.status).toBe('submitted');

		const beforeCheck = await store.recordAttempt(`${proofProblem.id}:4`, {
			proofId: proof.id,
			proofSelfChecked: true
		});
		expect(beforeCheck?.isCorrect).toBe(false);

		await markProofSelfChecked(proof.id);
		const hit = await store.recordAttempt(`${proofProblem.id}:4`, {
			proofId: proof.id,
			proofSelfChecked: true
		});
		expect(hit?.isCorrect).toBe(true);
		expect(hit?.progress[4].status).toBe('cleared');
	});

	it('reports sparks and suggests an unfinished next problem', async () => {
		const summaries = await store.getSummaries();
		const current = summaries.find((entry) => entry.id === problem.id);
		expect(current?.sparks).toBeGreaterThan(0);

		const next = await store.getNextScene(problem.id);
		expect(next?.id).toBe(shortcutId);
	});

	it('resets every problem to a fresh Door and empties the gallery', async () => {
		await store.resetProgress();

		const loaded = await store.getProblemWithProgress(problem.id);
		expect(loaded?.progress.map((entry) => entry.status)).toEqual([
			'available',
			'locked',
			'locked',
			'locked',
			'locked'
		]);
		expect(loaded?.progress.every((entry) => entry.attempts_count === 0)).toBe(true);

		const summaries = await store.getSummaries();
		expect(summaries.every((entry) => entry.cleared_count === 0)).toBe(true);
		expect(summaries.every((entry) => entry.masterstrokes === 0)).toBe(true);
		expect(summaries.every((entry) => entry.sparks === 0)).toBe(true);
		expect(await store.getPortfolio()).toHaveLength(0);
		expect(await store.getAngleProgress(problem.id)).toHaveLength(0);
	});

	it('settles a paper-practice Door on the first recorded question without a Door attempt', async () => {
		const miss = await store.recordAttempt(
			`${problem.id}:1`,
			{ value: true },
			{ entry: 'practice' }
		);

		expect(miss?.isCorrect).toBe(false);
		expect(miss?.progress.map((entry) => entry.status)).toEqual([
			'cleared',
			'available',
			'available',
			'available',
			'locked'
		]);
		expect(miss?.progress[0].attempts_count).toBe(0);
		expect(miss?.progress[1].attempts_count).toBe(1);
	});
});
