import { describe, expect, it } from 'vitest';
import {
	buildPracticeMix,
	buildTopicCatalog,
	filterPracticePool,
	normalizePracticeFilters,
	separateAdjacentTopics,
	summarizePracticeMix,
	type PracticePoolQuestion
} from '../src/lib/practice-pool';

function question(
	id: string,
	year: number,
	number: number,
	topic: string,
	part: string,
	overrides: Partial<PracticePoolQuestion> = {}
): PracticePoolQuestion {
	return {
		problemId: id,
		title: id,
		topic,
		subject: topic.split('/')[0],
		subtopic: topic.split('/')[1],
		exam: 'NBHM',
		year,
		number,
		part,
		section: part === 'Part M' ? 'Section 1' : 'Section 2',
		difficulty: 'stretch',
		cleared: false,
		attempted: false,
		levelCount: 5,
		clearedCount: 0,
		...overrides
	};
}

const pool: PracticePoolQuestion[] = [
	question('a1', 2026, 1, 'algebra/groups', 'Part M'),
	question('a2', 2025, 26, 'algebra/rings', 'Part D'),
	question('l1', 2026, 9, 'linear-algebra/vectors', 'Part M'),
	question('l2', 2024, 10, 'linear-algebra/matrices', 'Part M'),
	question('c1', 2023, 2, 'combinatorics/counting', 'Part M'),
	question('c2', 2025, 34, 'combinatorics/probability', 'Part D', { attempted: true }),
	question('solved', 2024, 1, 'algebra/groups', 'Part M', { cleared: true, clearedCount: 5 })
];

const allFilters = {
	years: [2023, 2024, 2025, 2026],
	subjects: [] as string[],
	topics: [] as string[],
	parts: [] as string[],
	includeSolved: false
};

describe('practice pool', () => {
	it('builds a subject and subtopic catalog with year counts', () => {
		const catalog = buildTopicCatalog(pool);
		const algebra = catalog.find((subject) => subject.subject === 'algebra');
		expect(algebra?.total).toBe(3);
		expect(algebra?.topics.find((topic) => topic.topic === 'algebra/groups')?.years).toEqual({
			2024: 1,
			2026: 1
		});
	});

	it('filters by year, topic, part, and solved state', () => {
		expect(filterPracticePool(pool, allFilters)).toHaveLength(6);
		expect(
			filterPracticePool(pool, { ...allFilters, years: [2026] }).map((q) => q.problemId)
		).toEqual(['a1', 'l1']);
		expect(
			filterPracticePool(pool, { ...allFilters, topics: ['algebra/groups'] }).map(
				(q) => q.problemId
			)
		).toEqual(['a1']);
		expect(
			filterPracticePool(pool, { ...allFilters, parts: ['Part D'] }).map((q) => q.problemId)
		).toEqual(['a2', 'c2']);
		expect(
			filterPracticePool(pool, { ...allFilters, includeSolved: true }).map((q) => q.problemId)
		).toContain('solved');
	});

	it('makes deterministic, duplicate-free sets for every mix mode', () => {
		for (const mode of ['balanced', 'topic', 'year', 'weak', 'gentle', 'stretch'] as const) {
			const first = buildPracticeMix(pool, allFilters, mode, 4);
			const second = buildPracticeMix(pool, allFilters, mode, 4);
			expect(first).toHaveLength(4);
			expect(first.map((q) => q.problemId)).toEqual(second.map((q) => q.problemId));
			expect(new Set(first.map((q) => q.problemId)).size).toBe(4);
		}
	});

	it('nudges duplicate subtopics apart when another subtopic is available', () => {
		const mixed = [
			question('g1', 2026, 1, 'algebra/groups', 'Part M'),
			question('g2', 2026, 2, 'algebra/groups', 'Part M'),
			question('r1', 2026, 3, 'algebra/rings', 'Part M'),
			question('g3', 2026, 4, 'algebra/groups', 'Part M')
		];
		expect(separateAdjacentTopics(mixed).map((q) => q.problemId)).toEqual([
			'g1',
			'r1',
			'g2',
			'g3'
		]);

		const sameTopic = mixed.filter((q) => q.topic === 'algebra/groups');
		expect(separateAdjacentTopics(sameTopic).map((q) => q.problemId)).toEqual([
			'g1',
			'g2',
			'g3'
		]);
	});

	it('spreads the first pass across years in year mode', () => {
		const selected = buildPracticeMix(pool, allFilters, 'year', 4);
		expect(new Set(selected.map((q) => q.year)).size).toBe(4);
	});

	it('prioritises attempted gaps in weak-first mode', () => {
		const selected = buildPracticeMix(pool, allFilters, 'weak', 1);
		expect(selected[0]?.problemId).toBe('c2');
	});

	it('summarises subject and year counts', () => {
		const summary = summarizePracticeMix(buildPracticeMix(pool, allFilters, 'balanced', 4));
		expect(summary.total).toBe(4);
		expect(Object.values(summary.years).reduce((sum, count) => sum + count, 0)).toBe(4);
	});

	it('normalises filters and rejects bad input', () => {
		expect(
			normalizePracticeFilters({
				years: ['2026', 2026, 'bad'],
				parts: ['Part M', 'Nope'],
				includeSolved: true
			})
		).toEqual({
			years: [2026],
			subjects: [],
			topics: [],
			parts: ['Part M'],
			includeSolved: true
		});
		expect(normalizePracticeFilters(null)).toBeNull();
	});
});
