import { topicLabel } from './topic';

export type PracticeMixMode = 'balanced' | 'topic' | 'year' | 'weak' | 'gentle' | 'stretch';

export type PracticePoolQuestion = {
	problemId: string;
	title: string;
	topic: string;
	subject: string;
	subtopic: string;
	exam: string;
	year: number;
	number: number;
	part: string;
	section: string;
	difficulty: string;
	cleared: boolean;
	attempted: boolean;
	levelCount: number;
	clearedCount: number;
};

export type PracticeFilters = {
	years: number[];
	subjects: string[];
	topics: string[];
	parts: string[];
	includeSolved: boolean;
};

export type PracticeTopicEntry = {
	topic: string;
	label: string;
	total: number;
	years: Record<number, number>;
};

export type PracticeSubjectCatalog = {
	subject: string;
	label: string;
	total: number;
	years: Record<number, number>;
	topics: PracticeTopicEntry[];
};

export type PracticeMixSummary = {
	total: number;
	subjects: Record<string, number>;
	years: Record<number, number>;
};

export type PracticeSetLink = {
	position: number;
	problemId: string;
	title: string;
	topic: string;
	year: number;
	number: number;
	cleared: boolean;
	attempted: boolean;
};

export type CustomPracticeSetRecord = {
	id: string;
	title: string;
	questionIds: string[];
	filters: PracticeFilters;
	mixMode: PracticeMixMode;
	createdAt: string;
	updatedAt: string;
};

export type PracticeSetNavigation = {
	id: string;
	title: string;
	currentPosition: number | null;
	total: number;
	questions: PracticeSetLink[];
	previous: PracticeSetLink | null;
	next: PracticeSetLink | null;
};

export const PRACTICE_MIX_MODES: Array<{
	key: PracticeMixMode;
	label: string;
	note: string;
}> = [
	{ key: 'balanced', label: 'Balanced', note: 'Spread across your chosen subjects.' },
	{ key: 'topic', label: 'Topic focus', note: 'Rotate through the chosen subtopics.' },
	{ key: 'year', label: 'Year spread', note: 'One question from each chosen year.' },
	{ key: 'weak', label: 'Weak-first', note: 'Start with attempted gaps and unfinished questions.' },
	{ key: 'gentle', label: 'Gentle', note: 'Earlier questions and a calmer opening.' },
	{ key: 'stretch', label: 'Stretch', note: 'Later, unattempted questions first.' }
];

export function practiceSubjectKey(topic: string): string {
	return topic.split('/')[0]?.trim() || topic;
}

export function practiceSubjectLabel(subject: string): string {
	return topicLabel(subject);
}

export function practiceSubtopicLabel(topic: string): string {
	return topicLabel(topic.split('/')[1] ?? topic);
}

function addYearCount(counts: Record<number, number>, year: number): void {
	counts[year] = (counts[year] ?? 0) + 1;
}

export function buildTopicCatalog(pool: PracticePoolQuestion[]): PracticeSubjectCatalog[] {
	const subjects = new Map<
		string,
		{
			total: number;
			years: Record<number, number>;
			topics: Map<string, { total: number; years: Record<number, number> }>;
		}
	>();

	for (const question of pool) {
		const subject = subjects.get(question.subject) ?? {
			total: 0,
			years: {},
			topics: new Map()
		};
		subject.total += 1;
		addYearCount(subject.years, question.year);

		const topic = subject.topics.get(question.topic) ?? { total: 0, years: {} };
		topic.total += 1;
		addYearCount(topic.years, question.year);
		subject.topics.set(question.topic, topic);
		subjects.set(question.subject, subject);
	}

	return [...subjects.entries()]
		.map(([subject, entry]) => ({
			subject,
			label: practiceSubjectLabel(subject),
			total: entry.total,
			years: entry.years,
			topics: [...entry.topics.entries()]
				.map(([topic, topicEntry]) => ({
					topic,
					label: practiceSubtopicLabel(topic),
					total: topicEntry.total,
					years: topicEntry.years
				}))
				.sort((a, b) => a.label.localeCompare(b.label))
		}))
		.sort((a, b) => a.label.localeCompare(b.label));
}

export function filterPracticePool(
	pool: PracticePoolQuestion[],
	filters: PracticeFilters
): PracticePoolQuestion[] {
	const years = new Set(filters.years);
	const subjects = new Set(filters.subjects);
	const topics = new Set(filters.topics);
	const parts = new Set(filters.parts);
	const hasTopicFilter = subjects.size > 0 || topics.size > 0;

	return pool.filter((question) => {
		if (years.size > 0 && !years.has(question.year)) return false;
		if (parts.size > 0 && !parts.has(question.part)) return false;
		if (!filters.includeSolved && question.cleared) return false;
		if (!hasTopicFilter) return true;
		return topics.has(question.topic) || subjects.has(question.subject);
	});
}

function comparePaperOrder(a: PracticePoolQuestion, b: PracticePoolQuestion): number {
	return b.year - a.year || a.number - b.number;
}

function roundRobin(
	questions: PracticePoolQuestion[],
	keyOf: (question: PracticePoolQuestion) => string,
	limit: number
): PracticePoolQuestion[] {
	const groups = new Map<string, PracticePoolQuestion[]>();
	for (const question of questions) {
		const key = keyOf(question);
		const group = groups.get(key) ?? [];
		group.push(question);
		groups.set(key, group);
	}
	for (const group of groups.values()) group.sort(comparePaperOrder);

	const keys = [...groups.keys()].sort();
	const result: PracticePoolQuestion[] = [];
	while (result.length < limit && keys.length > 0) {
		let added = false;
		for (const key of keys) {
			const group = groups.get(key);
			const next = group?.shift();
			if (!next) continue;
			result.push(next);
			added = true;
			if (result.length >= limit) break;
		}
		if (!added) break;
	}
	return result;
}

function difficultyRank(difficulty: string): number {
	if (difficulty === 'warmup') return 2;
	if (difficulty === 'core') return 1;
	return 0;
}

/**
 * Keep the mix's intent while nudging duplicate subtopics apart. The first
 * question stays fixed; later duplicates swap forward with the next different
 * subtopic. If every remaining question shares the subtopic, the order stays
 * unchanged because no separation is possible.
 */
export function separateAdjacentTopics(
	questions: PracticePoolQuestion[]
): PracticePoolQuestion[] {
	const ordered = questions.slice();
	for (let index = 1; index < ordered.length; index += 1) {
		const previousTopic = ordered[index - 1].topic;
		if (ordered[index].topic !== previousTopic) continue;

		let swapIndex = -1;
		for (let candidate = index + 1; candidate < ordered.length; candidate += 1) {
			if (ordered[candidate].topic !== previousTopic) {
				swapIndex = candidate;
				break;
			}
		}
		if (swapIndex === -1) continue;
		[ordered[index], ordered[swapIndex]] = [ordered[swapIndex], ordered[index]];
	}
	return ordered;
}

export function buildPracticeMix(
	pool: PracticePoolQuestion[],
	filters: PracticeFilters,
	mode: PracticeMixMode,
	size: number
): PracticePoolQuestion[] {
	const filtered = filterPracticePool(pool, filters);
	const limit = size > 0 ? Math.min(size, filtered.length) : filtered.length;
	let ordered: PracticePoolQuestion[];

	if (mode === 'balanced') {
		ordered = roundRobin(filtered, (question) => question.subject, limit);
	} else if (mode === 'topic') {
		ordered = roundRobin(filtered, (question) => question.topic, limit);
	} else if (mode === 'year') {
		ordered = roundRobin(filtered, (question) => String(question.year), limit);
	} else {
		ordered = filtered.slice();
		if (mode === 'weak') {
			ordered.sort((a, b) => {
				const score = (question: PracticePoolQuestion) =>
					(question.attempted && !question.cleared ? 4 : 0) +
					(!question.attempted ? 1 : 0) -
					(question.cleared ? 3 : 0);
				return score(b) - score(a) || comparePaperOrder(a, b);
			});
		} else if (mode === 'gentle') {
			ordered.sort(
				(a, b) =>
					difficultyRank(b.difficulty) - difficultyRank(a.difficulty) ||
					a.number - b.number ||
					b.year - a.year
			);
		} else {
			ordered.sort(
				(a, b) =>
					difficultyRank(a.difficulty) - difficultyRank(b.difficulty) ||
					Number(a.attempted) - Number(b.attempted) ||
					b.number - a.number ||
					b.year - a.year
			);
		}
		ordered = ordered.slice(0, limit);
	}
	return separateAdjacentTopics(ordered);
}

export function summarizePracticeMix(questions: PracticePoolQuestion[]): PracticeMixSummary {
	const subjects: Record<string, number> = {};
	const years: Record<number, number> = {};
	for (const question of questions) {
		subjects[question.subject] = (subjects[question.subject] ?? 0) + 1;
		years[question.year] = (years[question.year] ?? 0) + 1;
	}
	return { total: questions.length, subjects, years };
}

export function normalizePracticeFilters(value: unknown): PracticeFilters | null {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
	const record = value as Record<string, unknown>;
	const stringArray = (input: unknown): string[] =>
		Array.isArray(input)
			? [...new Set(input.filter((entry): entry is string => typeof entry === 'string' && entry.trim() !== ''))]
			: [];
	const numberArray = (input: unknown): number[] =>
		Array.isArray(input)
			? [...new Set(input.map(Number).filter((entry) => Number.isInteger(entry) && entry >= 1950))]
			: [];
	const parts = stringArray(record.parts).filter((part) => part === 'Part M' || part === 'Part D');
	return {
		years: numberArray(record.years),
		subjects: stringArray(record.subjects),
		topics: stringArray(record.topics),
		parts,
		includeSolved: record.includeSolved === true
	};
}

export function isPracticeMixMode(value: unknown): value is PracticeMixMode {
	return (
		value === 'balanced' ||
		value === 'topic' ||
		value === 'year' ||
		value === 'weak' ||
		value === 'gentle' ||
		value === 'stretch'
	);
}

export function practiceSetLink(
	question: PracticePoolQuestion,
	position: number
): PracticeSetLink {
	return {
		position,
		problemId: question.problemId,
		title: question.title,
		topic: question.topic,
		year: question.year,
		number: question.number,
		cleared: question.cleared,
		attempted: question.attempted
	};
}

export function buildPracticeSetNavigation(
	id: string,
	title: string,
	questions: PracticePoolQuestion[],
	problemId: string
): PracticeSetNavigation {
	const links = questions.map((question, index) => practiceSetLink(question, index + 1));
	const index = links.findIndex((question) => question.problemId === problemId);
	return {
		id,
		title,
		currentPosition: index >= 0 ? links[index].position : null,
		total: links.length,
		questions: links,
		previous: index > 0 ? links[index - 1] : null,
		next: index >= 0 && index < links.length - 1 ? links[index + 1] : null
	};
}
