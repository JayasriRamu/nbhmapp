import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
	practiceRunItemId,
	recommendedPracticeRunDuration,
	scorePracticeRunItem
} from '../src/lib/practice-run';
import type { AnswerPayload, Level, PaperResponse, Problem } from '../src/lib/types';

const problem = JSON.parse(
	readFileSync(
		join(process.cwd(), 'content', 'problems', 'nbhm-2026-q01-coprime-to-63.json'),
		'utf8'
	)
) as Problem;
const proofProblem = JSON.parse(
	readFileSync(
		join(process.cwd(), 'content', 'problems', 'placeholder-06-proof-workshop.json'),
		'utf8'
	)
) as Problem;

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

function level(number: number): Level {
	const entry = problem.levels.find((candidate) => candidate.level === number);
	if (!entry) throw new Error(`Missing level ${number}`);
	return entry;
}

describe('practice run scoring', () => {
	it('builds stable item ids', () => {
		expect(practiceRunItemId('nbhm-2026-q01-coprime-to-63', 4)).toBe(
			'nbhm-2026-q01-coprime-to-63@4'
		);
	});

	it('recommends a bounded duration for both modes', () => {
		expect(recommendedPracticeRunDuration(20, false)).toBe(80);
		expect(recommendedPracticeRunDuration(20, true)).toBe(160);
		expect(recommendedPracticeRunDuration(1, false)).toBe(15);
		expect(recommendedPracticeRunDuration(1, true)).toBe(30);
		expect(recommendedPracticeRunDuration(100, true)).toBe(180);
	});

	it('grades every graded level with the ladder answer matcher', () => {
		for (const number of [1, 2, 3, 4]) {
			const entry = level(number);
			if (entry.level === 0) throw new Error('The Door is not graded.');
			const correct = scorePracticeRunItem(entry, responseFor(entry.answer));
			expect(correct.autoGraded).toBe(true);
			expect(correct.isCorrect).toBe(true);
		}
	});

	it('marks wrong and blank answers as incorrect', () => {
		const entry = level(1);
		if (entry.level === 0) throw new Error('The Door is not graded.');
		const wrong = entry.answer.type === 'boolean' ? !entry.answer.value : false;
		expect(scorePracticeRunItem(entry, { value: wrong }).isCorrect).toBe(false);
		expect(scorePracticeRunItem(entry, null).isCorrect).toBe(false);
	});

	it('does not auto-grade proof answers', () => {
		const entry = proofProblem.levels.find((candidate) => candidate.level === 4);
		if (!entry || entry.level !== 4) throw new Error('Missing proof masterstroke.');
		const score = scorePracticeRunItem(entry, { value: 'An attempt.' });
		expect(score.autoGraded).toBe(false);
		expect(score.isCorrect).toBe(false);
	});
});
