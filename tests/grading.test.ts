import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { feedbackStrings, gradeLevel, isGentle } from '../src/lib/server/grading';
import { phaseForProblem } from '../src/lib/phases';
import { loadContent } from '../scripts/content';
import { VISUAL_IDS } from '../src/lib/visual-registry';
import type { Feedback, Problem } from '../src/lib/types';

const problem = JSON.parse(
	readFileSync(
		join(process.cwd(), 'content', 'problems', 'placeholder-01-real-analysis.json'),
		'utf8'
	)
) as Problem;

const level = (index: number) => problem.levels[index];

describe('content contract', () => {
	it('loads and validates every seeded problem', () => {
		const { problems, errors } = loadContent();
		expect(errors).toEqual([]);
		expect(problems).toHaveLength(166);
		expect(problems.every((entry) => entry.levels.length === 5)).toBe(true);
		expect(problems.every((entry) => (entry.related_questions?.length ?? 0) >= 6)).toBe(true);

		const archive = problems.filter((entry) => entry.meta.is_real_past_paper === true);
		const placeholders = problems.filter((entry) => entry.meta.is_real_past_paper !== true);
		expect(archive).toHaveLength(160);
		expect(placeholders).toHaveLength(6);

		for (const year of [2023, 2024, 2025, 2026]) {
			const numbers = archive
				.filter((entry) => entry.meta.year === year)
				.map((entry) => Number(entry.meta.number))
				.sort((a, b) => a - b);
			expect(numbers).toEqual(Array.from({ length: 40 }, (_, index) => index + 1));
		}
	});

	it('maps every official question into one of the five map phases', () => {
		const { problems } = loadContent();
		const archive = problems.filter((entry) => entry.meta.is_real_past_paper === true);

		function phaseNumbersFor(year: number) {
			const phaseNumbers: Record<string, number[]> = {};
			for (const entry of archive.filter((candidate) => candidate.meta.year === year)) {
				const phase = phaseForProblem({ id: entry.id, topic: String(entry.meta.topic) });
				(phaseNumbers[phase] ??= []).push(Number(entry.meta.number));
			}
			for (const numbers of Object.values(phaseNumbers)) {
				numbers.sort((a, b) => a - b);
			}
			return phaseNumbers;
		}

		expect(phaseNumbersFor(2025)).toEqual({
			analysis: [1, 2, 3, 9, 12, 20, 21, 26, 28, 36],
			'linear-algebra': [8, 11, 19, 24, 25, 32, 35],
			algebra: [4, 6, 14, 15, 18, 22, 23, 29, 37, 40],
			'analysis-geometry': [5, 13, 30, 31, 33, 34, 38, 39],
			combinatorics: [7, 10, 16, 17, 27]
		});
		expect(phaseNumbersFor(2023)).toEqual({
			analysis: [3, 5, 6, 7, 11, 12, 18, 19, 21, 22, 24, 27, 30, 35],
			'linear-algebra': [8, 14, 16, 17, 20, 25, 26, 33, 34, 36],
			algebra: [9, 13, 15, 23, 29, 31, 38, 39, 40],
			'analysis-geometry': [2, 10, 28, 32, 37],
			combinatorics: [1, 4]
		});
		expect(phaseNumbersFor(2024)).toEqual({
			analysis: [1, 4, 5, 6, 15, 17, 18, 22, 25, 27, 31, 35, 38, 39, 40],
			'linear-algebra': [8, 14, 20, 23, 24, 36],
			algebra: [3, 7, 9, 10, 11, 12, 26, 33, 34],
			'analysis-geometry': [16, 28, 29, 30, 32, 37],
			combinatorics: [2, 13, 19, 21]
		});
		expect(phaseNumbersFor(2026)).toEqual({
			analysis: [7, 17, 18, 20, 21, 22, 24, 25, 26, 32, 33, 39, 40],
			'linear-algebra': [9, 10, 11, 15, 19, 23, 31, 35],
			algebra: [1, 3, 4, 5, 16, 28, 29, 37, 38],
			'analysis-geometry': [12, 13, 30, 36],
			combinatorics: [2, 6, 8, 14, 27, 34]
		});

		expect(
			phaseForProblem({
				id: 'nbhm-2025-q16-repeated-averages',
				topic: 'sequences/repeated-averaging'
			})
		).toBe('combinatorics');
	});

	it('grades every archive masterstroke against its stored official key', () => {
		const { problems } = loadContent();
		const archive = problems.filter((entry) => entry.meta.is_real_past_paper === true);
		expect(archive).toHaveLength(160);
		for (const entry of archive) {
			const finale = entry.levels[4];
			const answer = finale.answer;
			expect(answer, `${entry.id}: missing finale answer`).toBeDefined();
			const response = { value: answer?.value } as Parameters<typeof gradeLevel>[1];
			const result = gradeLevel(finale as Parameters<typeof gradeLevel>[0], response);
			expect(result.isCorrect, `${entry.id}: stored key does not grade as correct`).toBe(true);
		}
	});

	it('gives every central problem a finite angle path of exactly three scenes', () => {
		const { problems } = loadContent();
		for (const entry of problems) {
			const angles = entry.angles ?? [];
			expect(angles.length).toBeGreaterThanOrEqual(2);
			expect(angles.length).toBeLessThanOrEqual(3);
			const placed = new Set<string>();
			for (const angle of angles) {
				expect(angle.question_ids).toHaveLength(3);
				expect(new Set(angle.question_ids).size).toBe(3);
				expect(angle.guidance.nudge_md.length).toBeGreaterThan(0);
				expect(angle.guidance.structure_md.length).toBeGreaterThan(0);
				expect(angle.guidance.example_md.length).toBeGreaterThan(0);
				expect(angle.finish.prompt_md.length).toBeGreaterThan(0);
				expect(angle.finish.explanation_md.length).toBeGreaterThan(0);
				for (const questionId of angle.question_ids) {
					const question = entry.related_questions?.find(
						(candidate) => candidate.id === questionId
					);
					expect(question).toBeDefined();
					expect(placed.has(questionId)).toBe(false);
					placed.add(questionId);
				}
				if (angle.finish.kind === 'mcq') {
					const optionIds = (angle.finish.options ?? []).map((option) => option.id);
					expect(optionIds.length).toBeGreaterThanOrEqual(2);
					expect(optionIds).toContain(String(angle.finish.answer.value));
				}
			}
			expect(placed.size).toBe(entry.related_questions?.length ?? 0);
		}
	});

	it('gives every central problem a concept-specific next stage of three questions', () => {
		const { problems } = loadContent();
		for (const entry of problems) {
			const nextStage = entry.next_stage;
			expect(nextStage, `${entry.id}: missing next_stage`).toBeDefined();
			const angle = entry.angles?.find((candidate) => candidate.id === nextStage?.angle_id);
			expect(angle, `${entry.id}: next_stage points at an unknown angle`).toBeDefined();
			expect(angle?.question_ids).toHaveLength(3);
			for (const questionId of angle?.question_ids ?? []) {
				const question = entry.related_questions?.find(
					(candidate) => candidate.id === questionId
				);
				expect(question, `${entry.id}: next-stage question ${questionId} is missing`).toBeDefined();
			}
		}
	});

	it('gives every graded level a substantive pre-answer clue', () => {
		const { problems } = loadContent();
		for (const entry of problems) {
			for (const level of entry.levels) {
				if (!level.graded) continue;
				expect('clue_md' in level, `${entry.id}:${level.level} is missing clue_md`).toBe(true);
				const clue = 'clue_md' in level ? level.clue_md : undefined;
				expect(clue?.trim().length ?? 0).toBeGreaterThan(40);
			}
		}
	});

	it('ships optional concept-keyed prerequisite clinics for the pilot topics', () => {
		const { problems, prerequisites, errors } = loadContent();
		expect(errors).toEqual([]);
		expect(prerequisites.map((entry) => entry.id)).toEqual([
			'maximum-vs-supremum',
			'cyclic-subgroups',
			'covering-correspondence'
		]);
		for (const prerequisite of prerequisites) {
			expect(prerequisite.probes.length).toBeGreaterThanOrEqual(2);
			expect(prerequisite.probes.length).toBeLessThanOrEqual(3);
			expect(prerequisite.teach_md.length).toBeGreaterThan(0);
			expect(prerequisite.source_md.length).toBeGreaterThan(0);
			if (prerequisite.visual_id) {
				expect(VISUAL_IDS).toContain(prerequisite.visual_id);
			}
			for (const probe of prerequisite.probes) {
				expect(probe.prompt_md.length).toBeGreaterThan(0);
				expect(probe.explanation_md.length).toBeGreaterThan(0);
				if (probe.kind === 'mcq') {
					const optionIds = (probe.options ?? []).map((option) => option.id);
					expect(optionIds.length).toBeGreaterThanOrEqual(2);
					expect(optionIds).toContain(String(probe.answer.value));
				}
			}
		}

		const real = problems.find((entry) => entry.id === 'placeholder-01-real-analysis');
		for (const levelNumber of [1, 2, 3]) {
			const level = real?.levels[levelNumber] as
				| { prerequisite?: { id: string }; visual_id?: string }
				| undefined;
			expect(level?.prerequisite?.id).toBe('maximum-vs-supremum');
			expect(level?.visual_id).toBe('supremum-sketch');
		}

		const q31 = problems.find((entry) => entry.id === 'nbhm-2025-q31-covering-spaces');
		const q31Level = (levelNumber: number) =>
			q31?.levels[levelNumber] as
				| { prerequisite?: { id: string }; visual_id?: string }
				| undefined;
		expect(q31Level(1)?.prerequisite?.id).toBe('cyclic-subgroups');
		expect(q31Level(2)?.prerequisite?.id).toBe('cyclic-subgroups');
		expect(q31Level(3)?.prerequisite?.id).toBe('covering-correspondence');
		expect(q31Level(3)?.visual_id).toBe('covering-sheets');
	});

	it('keeps every content visual inside the hand-authored registry', () => {
		const { problems, prerequisites } = loadContent();
		const known = new Set<string>(VISUAL_IDS);
		for (const entry of problems) {
			for (const level of entry.levels) {
				if (level.visual_id) expect(known.has(level.visual_id)).toBe(true);
			}
			for (const question of entry.related_questions ?? []) {
				if (question.visual_id) expect(known.has(question.visual_id)).toBe(true);
			}
		}
		for (const prerequisite of prerequisites) {
			if (prerequisite.visual_id) expect(known.has(prerequisite.visual_id)).toBe(true);
		}
	});

	it('includes the real 2025 algebraic-topology question', () => {
		const { problems } = loadContent();
		const real = problems.find((entry) => entry.id === 'nbhm-2025-q31-covering-spaces');
		expect(real).toBeDefined();
		expect(real?.meta.is_real_past_paper).toBe(true);
		expect(real?.meta.year).toBe(2025);
		expect(real?.meta.topic).toBe('algebraic-topology/covering-spaces');
		expect(real?.levels[4]?.level).toBe(4);
	});

	it('preserves the paper format for the true/false and multi-select archive questions', () => {
		const { problems } = loadContent();
		const q21 = problems.find((entry) => entry.id === 'nbhm-2025-q21-ode-pair');
		const q34 = problems.find((entry) => entry.id === 'nbhm-2025-q34-singularities');

		expect(q21?.meta.paper_format).toBe('true_false');
		expect(q21?.meta.official_answer_md).toContain('True');
		const q21Final = q21?.levels[4] as unknown as {
			kind: string;
			answer: { type: string; value: boolean[] };
			assertions: unknown[];
		};
		expect(q21Final.kind).toBe('true_false_pair');
		expect(q21Final.answer).toEqual({ type: 'boolean_pair', value: [true, true] });
		expect(q21Final.assertions).toHaveLength(2);

		expect(q34?.meta.paper_format).toBe('multi_select');
		expect(q34?.meta.official_answer_md).toBe('(c)');
		const q34Final = q34?.levels[4] as unknown as {
			kind: string;
			answer: { type: string; value: string[] };
			options: Array<{ id: string }>;
		};
		expect(q34Final.kind).toBe('short_answer');
		expect(q34Final.answer).toEqual({ type: 'multi_choice', value: ['c'] });
		expect(q34Final.options.map((option) => option.id)).toEqual(['a', 'b', 'c', 'd']);
	});

	it('records the Lean check and the book-anchored practice questions', () => {
		const real = loadContent().problems.find(
			(entry) => entry.id === 'nbhm-2025-q31-covering-spaces'
		);
		const verification = real?.meta.verification as
			| { status?: string; theorem?: string; axioms?: string[]; scope_md?: string }
			| undefined;

		expect(verification?.status).toBe('partial');
		expect(verification?.theorem).toBe('NbhmVerify.nbhm2025_q31_subgroup_count');
		expect(verification?.axioms).toEqual(['propext', 'Classical.choice', 'Quot.sound']);
		expect(verification?.scope_md).toContain('not');
		expect(verification?.scope_md).toContain('Hatcher');

		const questions = real?.related_questions ?? [];
		expect(questions).toHaveLength(9);
		expect(new Set(questions.map((question) => question.id)).size).toBe(9);
		expect(real?.angles).toHaveLength(3);
		expect(real?.angles?.every((angle) => angle.question_ids.length === 3)).toBe(true);
		expect(questions.filter((question) => question.lean_theorem).length).toBeGreaterThanOrEqual(4);
		expect(questions.some((question) => question.answer.type === 'number')).toBe(true);
		expect(questions.some((question) => question.answer.type === 'multi_choice')).toBe(true);
		for (const question of questions) {
			const optionIds = (question.options ?? []).map((option) => option.id);
			if (question.answer.type === 'choice') {
				expect(optionIds).toContain(question.answer.value);
			}
			if (question.answer.type === 'multi_choice') {
				for (const value of question.answer.value as string[]) {
					expect(optionIds).toContain(value);
				}
			}
			expect(question.concept_md.length).toBeGreaterThan(0);
			expect(question.source_md.length).toBeGreaterThan(0);
			if (question.lean_theorem) {
				expect(question.lean_theorem.startsWith('NbhmVerify.')).toBe(true);
			}
		}
	});
});

describe('grading', () => {
	it('clears the bridge without scoring it', () => {
		const result = gradeLevel(level(0), { optionId: 'visual' });
		expect(result.isCorrect).toBe(true);
		expect(result.feedback.error_class).toBeNull();
		expect(result.shortcut).toBeUndefined();
	});

	it('opens a shortcut from the ready door', () => {
		const result = gradeLevel(level(0), { optionId: 'ready' });
		expect(result.isCorrect).toBe(true);
		expect(result.shortcut).toBe(true);
	});

	it('marks a true statement correctly', () => {
		const result = gradeLevel(level(1), { value: false });
		expect(result.isCorrect).toBe(true);
		expect(result.feedback.refinement).toBeNull();
	});

	it('returns gentle refinement for a boundary miss', () => {
		const result = gradeLevel(level(1), { value: true });
		expect(result.isCorrect).toBe(false);
		expect(result.feedback.error_class).toBe('boundary-blindness');
		expect(result.feedback.refinement).toBeTruthy();
		expect(feedbackStrings(result.feedback).every(isGentle)).toBe(true);
	});

	it('does not treat a missing answer as false', () => {
		const result = gradeLevel(level(1), {});
		expect(result.isCorrect).toBe(false);
		expect(result.feedback.refinement).toBeTruthy();
	});

	it('grades an mcq by option id', () => {
		expect(gradeLevel(level(2), { optionId: 'b' }).isCorrect).toBe(true);
		const miss = gradeLevel(level(2), { optionId: 'c' });
		expect(miss.isCorrect).toBe(false);
		expect(miss.feedback.error_class).toBe('upper-bound-overreach');
	});

	it('grades a numeric short answer', () => {
		expect(gradeLevel(level(3), { value: '1' }).isCorrect).toBe(true);
		expect(gradeLevel(level(3), { value: 2 }).isCorrect).toBe(false);
		expect(gradeLevel(level(3), { value: 'not a number' }).isCorrect).toBe(false);
	});

	it('returns the reveal only after the masterstroke', () => {
		const result = gradeLevel(level(4), { optionId: 'b' });
		expect(result.isCorrect).toBe(true);
		expect(result.revealMd).toContain('supremum');
		expect(result.portfolioPromptMd).toBeTruthy();
	});

	it('grades a paired true/false answer as two assertions', () => {
		const feedback = (
			level(1) as unknown as { feedback: { correct: Feedback; incorrect: Feedback } }
		).feedback;
		const pair = {
			level: 4,
			kind: 'true_false_pair',
			label: 'Pair',
			graded: true,
			masterstroke: true,
			thread_md: 'thread',
			prompt_md: 'prompt',
			assertions: [
				{ id: 'a', text_md: 'first' },
				{ id: 'b', text_md: 'second' }
			],
			answer: { type: 'boolean_pair', value: [true, false] },
			feedback,
			reveal_md: 'reveal',
			portfolio_prompt_md: 'portfolio'
		} as unknown as Problem['levels'][number];
		expect(gradeLevel(pair, { value: [true, false] }).isCorrect).toBe(true);
		expect(gradeLevel(pair, { value: [false, false] }).isCorrect).toBe(false);
	});

	it('grades a multi-select answer without regard to order', () => {
		const feedback = (
			level(1) as unknown as { feedback: { correct: Feedback; incorrect: Feedback } }
		).feedback;
		const multi = {
			level: 4,
			kind: 'short_answer',
			label: 'Multi',
			graded: true,
			masterstroke: true,
			thread_md: 'thread',
			prompt_md: 'prompt',
			answer: { type: 'multi_choice', value: ['a', 'c'] },
			options: [],
			feedback,
			reveal_md: 'reveal',
			portfolio_prompt_md: 'portfolio'
		} as unknown as Problem['levels'][number];
		expect(gradeLevel(multi, { value: ['c', 'a'] }).isCorrect).toBe(true);
		expect(gradeLevel(multi, { value: ['a'] }).isCorrect).toBe(false);
	});

	it('grades text and expression answers, including accepted equivalents', () => {
		const feedback = (
			level(1) as unknown as { feedback: { correct: Feedback; incorrect: Feedback } }
		).feedback;
		const expression = {
			level: 4,
			kind: 'short_answer',
			label: 'Expression',
			graded: true,
			masterstroke: true,
			thread_md: 'thread',
			prompt_md: 'prompt',
			answer: { type: 'expression', value: '15!/10!', accept: ['360360'] },
			feedback,
			reveal_md: 'reveal',
			portfolio_prompt_md: 'portfolio'
		} as unknown as Problem['levels'][number];
		expect(gradeLevel(expression, { value: '15! / 10!' }).isCorrect).toBe(true);
		expect(gradeLevel(expression, { value: '360360' }).isCorrect).toBe(true);
		expect(gradeLevel(expression, { value: '15!/9!' }).isCorrect).toBe(false);
	});

	it('never clears a proof from a client claim alone', () => {
		const feedback = (
			level(1) as unknown as { feedback: { correct: Feedback; incorrect: Feedback } }
		).feedback;
		const proof = {
			level: 4,
			kind: 'proof',
			label: 'Proof',
			graded: true,
			masterstroke: true,
			thread_md: 'thread',
			prompt_md: 'prompt',
			answer: { type: 'proof', rubric_md: 'rubric', key_md: 'key' },
			feedback,
			reveal_md: 'reveal',
			portfolio_prompt_md: 'portfolio'
		} as unknown as Problem['levels'][number];
		expect(
			gradeLevel(proof, { proofId: 'forged', proofSelfChecked: true }, { proofValid: false })
				.isCorrect
		).toBe(false);
		expect(
			gradeLevel(proof, { proofId: 'real', proofSelfChecked: true }, { proofValid: true })
				.isCorrect
		).toBe(true);
	});
});

describe('the real 2025 topology problem', () => {
	const real = loadContent().problems.find(
		(entry) => entry.id === 'nbhm-2025-q31-covering-spaces'
	);

	it('grades the official answer and the tempting group-order distractor', () => {
		expect(real).toBeDefined();
		const finale = real!.levels[4] as unknown as Problem['levels'][number];
		expect((finale as unknown as { kind: string }).kind).toBe('short_answer');
		const hit = gradeLevel(finale, { value: '4' });
		expect(hit.isCorrect).toBe(true);
		expect(hit.revealMd).toContain('four');
		expect(hit.portfolioPromptMd).toBeTruthy();
		expect(gradeLevel(finale, { value: 'four' }).isCorrect).toBe(true);

		const miss = gradeLevel(finale, { value: '6' });
		expect(miss.isCorrect).toBe(false);
		expect(miss.feedback.error_class).toBe('cover-count-miss');
		expect(feedbackStrings(miss.feedback).every(isGentle)).toBe(true);
	});
});

describe('the real 2025 ODE pair', () => {
	const real = loadContent().problems.find((entry) => entry.id === 'nbhm-2025-q21-ode-pair');

	it('grades both assertions from the official key', () => {
		expect(real).toBeDefined();
		const finale = real!.levels[4] as unknown as Problem['levels'][number];
		expect((finale as unknown as { kind: string }).kind).toBe('true_false_pair');
		const hit = gradeLevel(finale, { value: [true, true] });
		expect(hit.isCorrect).toBe(true);
		expect(hit.revealMd).toContain('Both assertions are true');
		expect(gradeLevel(finale, { value: [true, false] }).isCorrect).toBe(false);
		expect(feedbackStrings(hit.feedback).every(isGentle)).toBe(true);
	});
});

describe('the real 2025 multi-select singularity problem', () => {
	const real = loadContent().problems.find(
		(entry) => entry.id === 'nbhm-2025-q34-singularities'
	);

	it('grades the official single-letter answer and rejects over-selection', () => {
		expect(real).toBeDefined();
		const finale = real!.levels[4] as unknown as Problem['levels'][number];
		const hit = gradeLevel(finale, { value: ['c'] });
		expect(hit.isCorrect).toBe(true);
		expect(hit.revealMd).toContain('Only (c) is true');
		expect(gradeLevel(finale, { value: ['b', 'c'] }).isCorrect).toBe(false);
		expect(gradeLevel(finale, { value: ['a'] }).isCorrect).toBe(false);
	});
});

describe('copy safety', () => {
	it('keeps every authored feedback string gentle', () => {
		const { problems } = loadContent();
		for (const entry of problems) {
			for (const item of entry.levels) {
				const feedbacks: Feedback[] = [];
				if ('feedback' in item && item.feedback) {
					feedbacks.push(item.feedback.correct, item.feedback.incorrect);
				}
				if (item.options) {
					for (const option of item.options) {
						if (option.feedback) feedbacks.push(option.feedback);
					}
				}
				for (const feedback of feedbacks) {
					expect(feedbackStrings(feedback).every(isGentle)).toBe(true);
				}
			}
		}
	}, 15000);
});
