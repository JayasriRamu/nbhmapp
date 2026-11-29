import { describe, expect, it } from 'vitest';
import type { PaperPlanCheck, PaperPlanQuestionSource } from '../src/lib/paper-plan';
import {
	buildPaperReadiness,
	clampPassTarget,
	DEFAULT_PASS_TARGET_M_SCORE,
	MAX_PASS_TARGET_M_SCORE,
	MIN_PASS_TARGET_M_SCORE
} from '../src/lib/paper-readiness';

function question(
	number: number,
	topic: string,
	options: Partial<PaperPlanQuestionSource> = {}
): PaperPlanQuestionSource {
	return {
		number,
		problemId: `problem-${number}`,
		title: `Question ${number}`,
		topic,
		cleared: false,
		attempted: false,
		...options
	};
}

function check(
	topic: string,
	outcome: PaperPlanCheck['outcome'],
	correct = 0,
	total = 2
): PaperPlanCheck {
	return { topic, outcome, correct, total };
}

function readiness(
	questions: PaperPlanQuestionSource[],
	options: {
		checks?: PaperPlanCheck[];
		strongTopics?: string[];
		targetMScore?: number;
	} = {}
) {
	return buildPaperReadiness({
		paperId: 'nbhm-2025',
		questions,
		checks: options.checks ?? [],
		strongTopics: options.strongTopics ?? [],
		targetMScore: options.targetMScore ?? DEFAULT_PASS_TARGET_M_SCORE
	});
}

describe('paper readiness', () => {
	it('clamps the learner target to the real M-Score range', () => {
		expect(clampPassTarget(999)).toBe(MAX_PASS_TARGET_M_SCORE);
		expect(clampPassTarget(-5)).toBe(MIN_PASS_TARGET_M_SCORE);
		expect(clampPassTarget(undefined)).toBe(DEFAULT_PASS_TARGET_M_SCORE);
		expect(clampPassTarget(null)).toBe(DEFAULT_PASS_TARGET_M_SCORE);
		expect(clampPassTarget('')).toBe(DEFAULT_PASS_TARGET_M_SCORE);
		expect(clampPassTarget('72.9')).toBe(72);
	});

	it('projects a low score when nothing is touched', () => {
		const questions = Array.from({ length: 40 }, (_, index) =>
			question(index + 1, index < 20 ? 'real-analysis' : 'linear-algebra')
		);
		const result = readiness(questions);
		expect(result.projectedMScore).toBe(32);
		expect(result.projectedDScore).toBe(38);
		expect(result.targetMScore).toBe(64);
		expect(result.gap).toBe(32);
		expect(result.onTrack).toBe(false);
		expect(result.selectedProjectedMScore).toBe(0);
	});

	it('is on track when every question is cleared', () => {
		const questions = Array.from({ length: 40 }, (_, index) =>
			question(index + 1, index < 20 ? 'real-analysis' : 'linear-algebra', { cleared: true })
		);
		const result = readiness(questions);
		expect(result.projectedMScore).toBe(152);
		expect(result.gap).toBe(0);
		expect(result.onTrack).toBe(true);
		expect(result.suggestions).toHaveLength(0);
	});

	it('raises the estimate when a strong topic checks out solid instead of gentle', () => {
		const questions = [question(1, 'real-analysis'), question(2, 'real-analysis')];
		const gentle = readiness(questions, {
			strongTopics: ['real-analysis'],
			checks: [check('real-analysis', 'gentle')]
		});
		const solid = readiness(questions, {
			strongTopics: ['real-analysis'],
			checks: [check('real-analysis', 'solid', 2, 2)]
		});
		expect(solid.projectedMScore).toBeGreaterThan(gentle.projectedMScore);
		expect(solid.selectedProjectedMScore).toBeGreaterThan(gentle.selectedProjectedMScore);
	});

	it('separates selected-topic marks from the whole-paper projection', () => {
		const questions = [question(1, 'real-analysis'), question(2, 'linear-algebra')];
		const result = readiness(questions, {
			strongTopics: ['real-analysis'],
			checks: [check('real-analysis', 'solid', 2, 2)]
		});
		expect(result.selectedProjectedMScore).toBe(2);
		expect(result.projectedMScore).toBe(3);
	});

	it('suggests the topics with the most untapped marks, capped at three', () => {
		const questions = [
			question(1, 'real-analysis'),
			question(2, 'real-analysis'),
			question(3, 'real-analysis'),
			question(4, 'linear-algebra'),
			question(5, 'group-theory'),
			question(6, 'number-theory')
		];
		const result = readiness(questions);
		expect(result.suggestions).toHaveLength(3);
		expect(result.suggestions[0].topic).toBe('real-analysis');
		expect(result.suggestions[0].questionNumber).toBe(1);
		expect(result.suggestions[0].level).toBe(1);
	});

	it('starts a gentle topic at the Spark and an almost topic at the Concept', () => {
		const questions = [question(1, 'real-analysis'), question(2, 'linear-algebra')];
		const gentle = readiness(questions, {
			strongTopics: ['real-analysis'],
			checks: [check('real-analysis', 'gentle')]
		});
		const almost = readiness(questions, {
			strongTopics: ['real-analysis'],
			checks: [check('real-analysis', 'almost', 1, 2)]
		});
		expect(gentle.suggestions.find((entry) => entry.topic === 'real-analysis')?.level).toBe(1);
		expect(almost.suggestions.find((entry) => entry.topic === 'real-analysis')?.level).toBe(2);
	});

	it('marks confidence from pulse-check evidence', () => {
		const questions = [question(1, 'real-analysis'), question(2, 'linear-algebra')];
		const low = readiness(questions, { strongTopics: ['real-analysis'] });
		const high = readiness(questions, {
			strongTopics: ['real-analysis'],
			checks: [check('real-analysis', 'solid', 2, 2)]
		});
		expect(low.confidence).toBe('low');
		expect(high.confidence).toBe('high');
	});

	it('looks at selected topics first when those topics alone fall short', () => {
		const questions = [
			question(1, 'real-analysis'),
			question(2, 'linear-algebra'),
			question(3, 'linear-algebra'),
			question(4, 'linear-algebra'),
			question(5, 'linear-algebra'),
			question(6, 'linear-algebra'),
			question(7, 'linear-algebra')
		];
		const result = readiness(questions, {
			strongTopics: ['real-analysis'],
			checks: [check('real-analysis', 'gentle')]
		});
		expect(result.selectedGap).toBeGreaterThan(0);
		expect(result.selectedOnTrack).toBe(false);
		expect(result.selectedTopicCount).toBe(1);
		expect(result.suggestions[0].topic).toBe('real-analysis');
	});
});
