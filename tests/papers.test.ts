import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
	computePaperScores,
	getPaperDefinition,
	paperSectionForNumber
} from '../src/lib/papers';
import { scorePaperAnswer } from '../src/lib/paper-score';
import type { Level4, Problem } from '../src/lib/types';

const paper = getPaperDefinition('nbhm-2025');
if (!paper) throw new Error('The 2025 paper definition is missing.');

const paper2023 = getPaperDefinition('nbhm-2023');
if (!paper2023) throw new Error('The 2023 paper definition is missing.');

const paper2024 = getPaperDefinition('nbhm-2024');
if (!paper2024) throw new Error('The 2024 paper definition is missing.');

const paper2026 = getPaperDefinition('nbhm-2026');
if (!paper2026) throw new Error('The 2026 paper definition is missing.');

const contentDir = join(process.cwd(), 'content', 'problems');
const archiveFiles = readdirSync(contentDir)
	.filter((name) => name.startsWith('nbhm-2025-') && name.endsWith('.json'))
	.sort();
const archive = archiveFiles.map((name) =>
	JSON.parse(readFileSync(join(contentDir, name), 'utf8'))
) as Problem[];

const archive2023 = readdirSync(contentDir)
	.filter((name) => name.startsWith('nbhm-2023-') && name.endsWith('.json'))
	.sort()
	.map((name) => JSON.parse(readFileSync(join(contentDir, name), 'utf8'))) as Problem[];

const archive2024 = readdirSync(contentDir)
	.filter((name) => name.startsWith('nbhm-2024-') && name.endsWith('.json'))
	.sort()
	.map((name) => JSON.parse(readFileSync(join(contentDir, name), 'utf8'))) as Problem[];

const archive2026 = readdirSync(contentDir)
	.filter((name) => name.startsWith('nbhm-2026-') && name.endsWith('.json'))
	.sort()
	.map((name) => JSON.parse(readFileSync(join(contentDir, name), 'utf8'))) as Problem[];

const allArchive = [...archive2023, ...archive2024, ...archive, ...archive2026];

function masterstroke(problem: Problem): Level4 {
	const level = problem.levels.find((entry) => entry.level === 4);
	if (!level || level.level !== 4) throw new Error(`${problem.id} has no Masterstroke.`);
	return level;
}

describe('archive topic coverage', () => {
	it('tags all 160 archive questions with a subject and subtopic', () => {
		expect(allArchive).toHaveLength(160);
		for (const problem of allArchive) {
			expect(problem.meta.topic).toMatch(/^[a-z0-9-]+\/[a-z0-9-]+$/);
			const [subject, subtopic] = problem.meta.topic.split('/');
			expect(subject.length).toBeGreaterThan(0);
			expect(subtopic.length).toBeGreaterThan(0);
		}
	});
});

describe('previous-year paper structure', () => {
	it('has all 40 official questions and the four official sections', () => {
		expect(paper.totalQuestions).toBe(40);
		expect(paper.durationMinutes).toBe(180);
		expect(paper.sections.map((section) => section.to - section.from + 1)).toEqual([
			20, 5, 10, 5
		]);
		expect(archive).toHaveLength(40);
	});

	it('places every archive question in the matching part and section', () => {
		for (const problem of archive) {
			const number = problem.meta.number;
			expect(number).not.toBeNull();
			const section = paperSectionForNumber(paper, number as number);
			expect(section).toBeDefined();
			expect(section?.part).toBe(problem.meta.part);
			expect(section?.section).toBe(problem.meta.section);
		}
	});

	it('uses the official M-Score and D-Score maxima', () => {
		expect(
			computePaperScores(paper, { m1: 80, m2: 20, d1: 40, d2: 20 })
		).toEqual({ mScore: 160, dScore: 190 });
	});
});

describe('2023 paper structure', () => {
	it('has all 40 official questions and the four official sections', () => {
		expect(paper2023.totalQuestions).toBe(40);
		expect(paper2023.durationMinutes).toBe(180);
		expect(paper2023.sections.map((section) => section.to - section.from + 1)).toEqual([
			20, 5, 10, 5
		]);
		expect(archive2023).toHaveLength(40);
	});

	it('places every archive question in the matching part and section', () => {
		for (const problem of archive2023) {
			const number = problem.meta.number;
			expect(number).not.toBeNull();
			const section = paperSectionForNumber(paper2023, number as number);
			expect(section).toBeDefined();
			expect(section?.part).toBe(problem.meta.part);
			expect(section?.section).toBe(problem.meta.section);
		}
	});

	it('uses the official M-Score and D-Score maxima', () => {
		expect(
			computePaperScores(paper2023, { m1: 80, m2: 20, d1: 40, d2: 20 })
		).toEqual({ mScore: 160, dScore: 190 });
	});
});

describe('2024 paper structure', () => {
	it('has all 40 official questions and the four official sections', () => {
		expect(paper2024.totalQuestions).toBe(40);
		expect(paper2024.durationMinutes).toBe(180);
		expect(paper2024.sections.map((section) => section.to - section.from + 1)).toEqual([
			20, 5, 10, 5
		]);
		expect(archive2024).toHaveLength(40);
	});

	it('places every archive question in the matching part and section', () => {
		for (const problem of archive2024) {
			const number = problem.meta.number;
			expect(number).not.toBeNull();
			const section = paperSectionForNumber(paper2024, number as number);
			expect(section).toBeDefined();
			expect(section?.part).toBe(problem.meta.part);
			expect(section?.section).toBe(problem.meta.section);
		}
	});

	it('uses the official M-Score and D-Score maxima', () => {
		expect(
			computePaperScores(paper2024, { m1: 80, m2: 20, d1: 40, d2: 20 })
		).toEqual({ mScore: 160, dScore: 190 });
	});
});

describe('2026 paper structure', () => {
	it('has all 40 official questions and the four official sections', () => {
		expect(paper2026.totalQuestions).toBe(40);
		expect(paper2026.durationMinutes).toBe(180);
		expect(paper2026.sections.map((section) => section.to - section.from + 1)).toEqual([
			20, 5, 10, 5
		]);
		expect(archive2026).toHaveLength(40);
	});

	it('places every archive question in the matching part and section', () => {
		for (const problem of archive2026) {
			const number = problem.meta.number;
			expect(number).not.toBeNull();
			const section = paperSectionForNumber(paper2026, number as number);
			expect(section).toBeDefined();
			expect(section?.part).toBe(problem.meta.part);
			expect(section?.section).toBe(problem.meta.section);
		}
	});

	it('uses the official M-Score and D-Score maxima', () => {
		expect(
			computePaperScores(paper2026, { m1: 80, m2: 20, d1: 40, d2: 20 })
		).toEqual({ mScore: 160, dScore: 190 });
	});
});

describe('paper scoring', () => {
	const q1 = archive.find((problem) => problem.meta.number === 1);
	const q21 = archive.find((problem) => problem.meta.number === 21);
	if (!q1 || !q21) throw new Error('Scoring fixtures are missing.');
	const m1 = paper.sections.find((section) => section.id === 'm1');
	const m2 = paper.sections.find((section) => section.id === 'm2');
	if (!m1 || !m2) throw new Error('Section fixtures are missing.');

	it('awards four marks only for a complete short answer', () => {
		const level = masterstroke(q1);
		expect(scorePaperAnswer(level, m1, { value: ['b', 'c'] })).toMatchObject({
			isCorrect: true,
			marks: 4,
			maxMarks: 4
		});
		expect(scorePaperAnswer(level, m1, { value: ['b'] }).marks).toBe(0);
		expect(scorePaperAnswer(level, m1, null).marks).toBe(0);
	});

	it('scores true/false assertions with the +2 / -2 / 0 rule', () => {
		const level = masterstroke(q21);
		expect(scorePaperAnswer(level, m2, { value: [true, true] })).toMatchObject({
			isCorrect: true,
			marks: 4,
			maxMarks: 4
		});
		expect(scorePaperAnswer(level, m2, { value: [true, false] }).marks).toBe(0);
		expect(scorePaperAnswer(level, m2, { value: [true, null] }).marks).toBe(2);
		expect(scorePaperAnswer(level, m2, { value: [null, null] }).marks).toBe(0);
	});
});
