import { describe, expect, it } from 'vitest';
import { buildPaperReport } from '../src/lib/paper-report';

describe('paper topic report', () => {
	it('counts solved, attempted, and untouched questions by subject', () => {
		const report = buildPaperReport([
			{ number: 1, topic: 'real-analysis/metric-spaces', solved: true, attempted: true },
			{ number: 2, topic: 'real-analysis/series', solved: false, attempted: true },
			{ number: 3, topic: 'real-analysis/series', solved: false, attempted: false },
			{ number: 4, topic: 'algebra/subrings', solved: false, attempted: false },
			{ number: 5, topic: 'algebra/galois-theory', solved: false, attempted: false }
		]);

		expect(report.total).toBe(5);
		expect(report.solved).toBe(1);
		expect(report.attempted).toBe(2);
		expect(report.notAttempted).toBe(3);
		expect(report.topics).toHaveLength(2);

		const realAnalysis = report.topics.find((topic) => topic.topic === 'real-analysis');
		expect(realAnalysis).toMatchObject({
			total: 3,
			solved: 1,
			attempted: 2,
			notAttempted: 1,
			status: 'in-progress',
			unattemptedNumbers: [3]
		});
		expect(realAnalysis?.questions.map((question) => question.topic)).toEqual([
			'real-analysis/metric-spaces',
			'real-analysis/series',
			'real-analysis/series'
		]);

		const algebra = report.topics.find((topic) => topic.topic === 'algebra');
		expect(algebra).toMatchObject({
			total: 2,
			solved: 0,
			attempted: 0,
			notAttempted: 2,
			status: 'not-attempted',
			unattemptedNumbers: [4, 5]
		});
	});

	it('marks a subject complete only when every question is solved', () => {
		const report = buildPaperReport([
			{ number: 1, topic: 'geometry/spaces', solved: true, attempted: true },
			{ number: 2, topic: 'geometry/maps', solved: true, attempted: true }
		]);

		expect(report.solved).toBe(2);
		expect(report.notAttempted).toBe(0);
		expect(report.topics[0].status).toBe('complete');
	});

	it('treats a solved question as attempted even if its attempt row is missing', () => {
		const report = buildPaperReport([
			{ number: 1, topic: 'analysis/metrics', solved: true, attempted: false }
		]);

		expect(report.attempted).toBe(1);
		expect(report.notAttempted).toBe(0);
		expect(report.topics[0]).toMatchObject({
			solved: 1,
			attempted: 1,
			notAttempted: 0,
			unattemptedNumbers: [],
			status: 'complete'
		});
	});

	it('keeps paper order inside each subject', () => {
		const report = buildPaperReport([
			{ number: 7, topic: 'analysis/topology', solved: false, attempted: false },
			{ number: 2, topic: 'analysis/metrics', solved: false, attempted: false },
			{ number: 5, topic: 'analysis/series', solved: false, attempted: false }
		]);

		expect(report.topics[0].questionNumbers).toEqual([7, 2, 5]);
	});
});
