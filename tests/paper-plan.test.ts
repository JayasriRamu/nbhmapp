import { describe, expect, it } from 'vitest';
import {
	buildPaperPlanSummary,
	generatePaperPlan,
	paperPlanPaceCount,
	type PaperPlanCheck,
	type PaperPlanInput,
	type PaperPlanQuestionSource
} from '../src/lib/paper-plan';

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

function plan(questions: PaperPlanQuestionSource[], input: Partial<PaperPlanInput> = {}) {
	return generatePaperPlan(
		{ id: 'nbhm-2025', shortTitle: 'Test paper', questions },
		{ days: 3, pace: 'steady', strongTopics: [], checks: [], ...input }
	);
}

function checksFor(checks: Array<[string, PaperPlanCheck['outcome']]>): PaperPlanCheck[] {
	return checks.map(([topic, outcome]) => ({ topic, outcome, correct: 0, total: 2 }));
}

describe('paper plan generator', () => {
	it('keeps a one-day plan self-paced and leaves the full test out', () => {
		const result = plan([question(1, 'real-analysis'), question(2, 'linear-algebra')], {
			days: 1,
			pace: 'light'
		});
		expect(result.days).toBe(1);
		expect(result.sessions).toHaveLength(1);
		expect(result.sessions[0].kind).toBe('study');
		expect(result.sessions.some((session) => session.kind === 'test')).toBe(false);
	});

	it('ends a two-day plan with the full test', () => {
		const result = plan([question(1, 'real-analysis'), question(2, 'linear-algebra')], {
			days: 2,
			pace: 'steady'
		});
		expect(result.sessions).toHaveLength(2);
		expect(result.sessions[1].kind).toBe('test');
		expect(result.sessions[1].index).toBe(2);
	});

	it('maps pace to one, two, or three questions per study session', () => {
		const questions = Array.from({ length: 12 }, (_, index) =>
			question(index + 1, 'real-analysis')
		);
		const light = plan(questions, { days: 4, pace: 'light' });
		const steady = plan(questions, { days: 4, pace: 'steady' });
		const deep = plan(questions, { days: 4, pace: 'deep' });

		expect(paperPlanPaceCount('light')).toBe(1);
		expect(paperPlanPaceCount('steady')).toBe(2);
		expect(paperPlanPaceCount('deep')).toBe(3);
		expect(light.sessions[0].questions).toHaveLength(1);
		expect(steady.sessions[0].questions).toHaveLength(2);
		expect(deep.sessions[0].questions).toHaveLength(3);
	});

	it('puts weak subjects before a confirmed strong topic', () => {
		const result = plan(
			[
				question(1, 'group-theory/a'),
				question(2, 'group-theory/b'),
				question(3, 'real-analysis/a'),
				question(4, 'real-analysis/b'),
				question(5, 'linear-algebra/a'),
				question(6, 'linear-algebra/b')
			],
			{
				days: 4,
				pace: 'light',
				strongTopics: ['group-theory'],
				checks: checksFor([['group-theory', 'solid']])
			}
		);
		const flat = result.sessions.flatMap((session) => session.questions);
		const groupIndex = flat.findIndex((entry) => entry.topic.startsWith('group-theory'));
		const weakIndex = flat.findIndex(
			(entry) => entry.topic.startsWith('real-analysis') || entry.topic.startsWith('linear-algebra')
		);
		expect(weakIndex).toBeGreaterThanOrEqual(0);
		expect(groupIndex).toBeGreaterThan(weakIndex);
		expect(flat.filter((entry) => entry.topic.startsWith('group-theory'))).toHaveLength(1);
	});

	it('puts a gentle foundation before the strong topic that did not feel solid', () => {
		const result = plan(
			[
				question(1, 'real-analysis/a'),
				question(2, 'real-analysis/b'),
				question(3, 'sequences/a'),
				question(4, 'sequences/b'),
				question(5, 'sequences/c'),
				question(6, 'calculus/a'),
				question(7, 'calculus/b'),
				question(8, 'calculus/c')
			],
			{
				days: 4,
				pace: 'steady',
				strongTopics: ['real-analysis'],
				checks: checksFor([['real-analysis', 'gentle']])
			}
		);
		const flat = result.sessions.flatMap((session) => session.questions);
		const firstFoundation = flat.findIndex((entry) => entry.reason === 'gentle-start');
		const firstStrong = flat.findIndex((entry) => entry.topic.startsWith('real-analysis'));
		expect(firstFoundation).toBeGreaterThanOrEqual(0);
		expect(firstStrong).toBeGreaterThan(-1);
		expect(firstFoundation).toBeLessThan(firstStrong);
	});

	it('never duplicates a question across sessions', () => {
		const questions = Array.from({ length: 18 }, (_, index) =>
			question(index + 1, index % 2 === 0 ? 'real-analysis' : 'linear-algebra')
		);
		const result = plan(questions, { days: 14, pace: 'deep' });
		const ids = result.sessions.flatMap((session) =>
			session.questions.map((entry) => entry.problemId)
		);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('keeps exactly the requested number of sessions with sequential indices', () => {
		const questions = Array.from({ length: 20 }, (_, index) =>
			question(index + 1, 'real-analysis')
		);
		const result = plan(questions, { days: 7, pace: 'steady' });
		expect(result.sessions).toHaveLength(7);
		expect(result.sessions.map((session) => session.index)).toEqual([1, 2, 3, 4, 5, 6, 7]);
		expect(result.sessions.at(-1)?.kind).toBe('test');
	});

	it('counts questions that did not fit as left open', () => {
		const questions = Array.from({ length: 8 }, (_, index) =>
			question(index + 1, 'real-analysis')
		);
		const result = plan(questions, { days: 1, pace: 'light' });
		expect(result.sessions[0].questions).toHaveLength(1);
		expect(result.leftOpen).toBe(7);
	});

	it('caps strong topics at four and ignores checks for other topics', () => {
		const result = plan([question(1, 'real-analysis')], {
			days: 2,
			strongTopics: [
				'real-analysis',
				'linear-algebra',
				'group-theory',
				'number-theory',
				'sequences'
			],
			checks: checksFor([
				['real-analysis', 'solid'],
				['linear-algebra', 'gentle'],
				['group-theory', 'almost'],
				['number-theory', 'gentle'],
				['sequences', 'solid']
			])
		});
		expect(result.strongTopics).toHaveLength(4);
		expect(result.checks).toHaveLength(4);
		expect(result.checks.some((check) => check.topic === 'sequences')).toBe(false);
	});

	it('builds a next-session summary that skips completed sessions', () => {
		const result = plan([question(1, 'real-analysis'), question(2, 'linear-algebra')], {
			days: 3,
			pace: 'light'
		});
		const summary = buildPaperPlanSummary({
			plan: result,
			completedSessions: [1, 3]
		});
		expect(summary.nextSession?.index).toBe(2);
	});

	it('carries the learner pass target and a readiness estimate', () => {
		const result = plan(
			[question(1, 'real-analysis'), question(2, 'linear-algebra')],
			{
				days: 2,
				pace: 'light',
				strongTopics: ['real-analysis'],
				checks: checksFor([['real-analysis', 'solid']]),
				targetMScore: 80
			}
		);
		expect(result.targetMScore).toBe(80);
		expect(result.readiness?.targetMScore).toBe(80);
		expect(result.readiness?.selectedProjectedMScore).toBeGreaterThan(0);
		expect(result.readiness?.projectedMScore).toBeGreaterThanOrEqual(
			result.readiness?.selectedProjectedMScore ?? 0
		);
	});

	it('clamps an out-of-range pass target when the plan is generated', () => {
		const result = plan([question(1, 'real-analysis')], { targetMScore: 999 });
		expect(result.targetMScore).toBe(160);
	});
});
