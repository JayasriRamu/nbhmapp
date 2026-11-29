import { getPaperDefinition, paperSectionForNumber } from './papers';
import { topicLabel } from './topic';
import type { PaperPlanCheck, PaperPlanCheckOutcome } from './paper-plan';

export const DEFAULT_PASS_TARGET_M_SCORE = 64;
export const MIN_PASS_TARGET_M_SCORE = 0;
export const MAX_PASS_TARGET_M_SCORE = 160;

/** Clamp a learner-chosen target to the real M-Score range. */
export function clampPassTarget(value: unknown): number {
	if (value === null || value === undefined) return DEFAULT_PASS_TARGET_M_SCORE;
	if (typeof value === 'string' && value.trim() === '') return DEFAULT_PASS_TARGET_M_SCORE;
	const number = typeof value === 'number' ? value : Number(value);
	if (!Number.isFinite(number)) return DEFAULT_PASS_TARGET_M_SCORE;
	return Math.max(
		MIN_PASS_TARGET_M_SCORE,
		Math.min(MAX_PASS_TARGET_M_SCORE, Math.trunc(number))
	);
}

export type PaperReadinessQuestion = {
	number: number;
	problemId: string;
	title: string;
	topic: string;
	cleared: boolean;
	attempted: boolean;
	/** Optional ladder counts; the paper index supplies them when available. */
	clearedCount?: number;
	levelCount?: number;
	cleared_count?: number;
	level_count?: number;
};

export type PaperReadinessStatus = 'on-track' | 'close' | 'needs-practice';

export type PaperReadinessTopic = {
	topic: string;
	label: string;
	total: number;
	solved: number;
	attempted: number;
	maxMarks: number;
	maxDMarks: number;
	pulseOutcome: PaperPlanCheckOutcome | null;
	factor: number;
	projectedMarks: number;
	projectedDMarks: number;
	status: PaperReadinessStatus;
};

export type PaperReadinessSuggestion = {
	topic: string;
	label: string;
	problemId: string;
	questionNumber: number;
	title: string;
	/** 1 = Spark, 2 = Concept, 3 = Technique, 4 = Masterstroke. */
	level: number;
	reason: 'gentle-start' | 'concept' | 'first-open';
	note: string;
};

export type PaperReadiness = {
	targetMScore: number;
	projectedMScore: number;
	selectedProjectedMScore: number;
	selectedGap: number;
	selectedOnTrack: boolean;
	selectedTopicCount: number;
	projectedDScore: number;
	gap: number;
	onTrack: boolean;
	confidence: 'high' | 'medium' | 'low';
	topics: PaperReadinessTopic[];
	suggestions: PaperReadinessSuggestion[];
};

const PULSE_FACTOR: Record<PaperPlanCheckOutcome, number> = {
	solid: 0.9,
	almost: 0.65,
	gentle: 0.4,
	'self-reported': 0.55,
	'already-complete': 0.95
};

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value));
}

function subjectKey(topic: string): string {
	return topic.split('/')[0]?.trim() || topic;
}

function subjectLabel(topic: string): string {
	return topicLabel(subjectKey(topic));
}

function questionMarks(
	paperId: string,
	number: number
): { m: number; d: number } {
	const paper = getPaperDefinition(paperId);
	const section = paper ? paperSectionForNumber(paper, number) : undefined;
	if (!section) return { m: 0, d: 0 };
	const count = Math.max(1, section.to - section.from + 1);
	const m = section.maxMarks / count;
	const d = section.part === 'Part D' ? m * 1.5 : m;
	return { m, d };
}

function topicStatus(factor: number): PaperReadinessStatus {
	if (factor >= 0.75) return 'on-track';
	if (factor >= 0.45) return 'close';
	return 'needs-practice';
}

function openQuestionSort(a: PaperReadinessQuestion, b: PaperReadinessQuestion): number {
	if (a.attempted !== b.attempted) return a.attempted ? -1 : 1;
	return a.number - b.number;
}

function suggestionLevel(
	outcome: PaperPlanCheckOutcome | null,
	attempted: number,
	solved: number
): number {
	if (outcome === 'gentle') return 1;
	if (outcome === 'almost') return 2;
	if (solved > 0 || attempted > 0) return 2;
	return 1;
}

function suggestionReason(
	outcome: PaperPlanCheckOutcome | null
): PaperReadinessSuggestion['reason'] {
	if (outcome === 'gentle') return 'gentle-start';
	if (outcome === 'almost') return 'concept';
	return 'first-open';
}

function suggestionNote(
	outcome: PaperPlanCheckOutcome | null,
	untappedMarks: number
): string {
	const marks = Math.max(0, Math.round(untappedMarks));
	if (outcome === 'gentle') {
		return `A gentle Spark here holds about ${marks} marks on the paper.`;
	}
	if (outcome === 'almost') {
		return `One Concept step here holds about ${marks} marks on the paper.`;
	}
	return `This topic still holds about ${marks} marks. Start where the ladder opens.`;
}

/**
 * Estimate the written-test score reachable from the learner's current ladder
 * progress plus the pulse-check outcomes for the selected strong topics.
 * It is deliberately evidence-based and read-only; no attempt or progress row
 * is ever written here.
 */
export function buildPaperReadiness(input: {
	paperId: string;
	questions: PaperReadinessQuestion[];
	checks: PaperPlanCheck[];
	strongTopics: string[];
	targetMScore?: number;
}): PaperReadiness {
	const targetMScore = clampPassTarget(input.targetMScore);
	const selected = new Set(input.strongTopics.map((topic) => subjectKey(topic)));
	const checkByTopic = new Map(
		input.checks.map((check) => [subjectKey(check.topic), check])
	);

	const grouped = new Map<string, PaperReadinessQuestion[]>();
	for (const question of input.questions) {
		const key = subjectKey(question.topic);
		const entries = grouped.get(key) ?? [];
		entries.push(question);
		grouped.set(key, entries);
	}

	const topics: PaperReadinessTopic[] = [...grouped.entries()]
		.map(([topic, entries]) => {
			const total = entries.length;
			const solved = entries.filter((question) => question.cleared).length;
			const attempted = Math.max(
				solved,
				entries.filter((question) => question.attempted).length
			);
			const attemptedOnly = Math.max(0, attempted - solved);
			const ladderFactor = clamp(
				0.15 +
					(total > 0 ? 0.8 * (solved / total) : 0) +
					(total > 0 ? 0.2 * (attemptedOnly / total) : 0),
				0.1,
				0.95
			);
			const check = checkByTopic.get(topic);
			const pulseOutcome = selected.has(topic) && check ? check.outcome : null;
			const pulseFactor = pulseOutcome === null ? null : PULSE_FACTOR[pulseOutcome];
			const factor =
				pulseFactor === null
					? Math.max(0.2, ladderFactor)
					: clamp(0.55 * pulseFactor + 0.45 * ladderFactor, 0.1, 0.95);

			const maxMarks = entries.reduce(
				(totalMarks, question) => totalMarks + questionMarks(input.paperId, question.number).m,
				0
			);
			const maxDMarks = entries.reduce(
				(totalMarks, question) => totalMarks + questionMarks(input.paperId, question.number).d,
				0
			);

			return {
				topic,
				label: subjectLabel(topic),
				total,
				solved,
				attempted,
				maxMarks,
				maxDMarks,
				pulseOutcome,
				factor,
				projectedMarks: maxMarks * factor,
				projectedDMarks: maxDMarks * factor,
				status: topicStatus(factor)
			};
		})
		.sort((a, b) => a.label.localeCompare(b.label));

	const projectedMScore = Math.round(
		topics.reduce((total, topic) => total + topic.projectedMarks, 0)
	);
	const selectedProjectedMScore = Math.round(
		topics
			.filter((topic) => selected.has(topic.topic))
			.reduce((total, topic) => total + topic.projectedMarks, 0)
	);
	const projectedDScore = Math.round(
		topics.reduce((total, topic) => total + topic.projectedDMarks, 0)
	);
	const gap = Math.max(0, targetMScore - projectedMScore);
	const onTrack = gap === 0;
	const selectedGap = Math.max(0, targetMScore - selectedProjectedMScore);
	const selectedOnTrack = selectedGap === 0;

	const selectedTopics = topics.filter((topic) => selected.has(topic.topic));
	const evidenced = selectedTopics.filter(
		(topic) => topic.pulseOutcome !== null && topic.pulseOutcome !== 'self-reported'
	).length;
	const confidence: PaperReadiness['confidence'] =
		selectedTopics.length === 0
			? 'low'
			: evidenced === selectedTopics.length
				? 'high'
				: evidenced > 0
					? 'medium'
					: 'low';

	const suggestions: PaperReadinessSuggestion[] = topics
		.filter((topic) => topic.solved < topic.total)
		.map((topic) => {
			const open = (grouped.get(topic.topic) ?? [])
				.filter((question) => !question.cleared)
				.sort(openQuestionSort);
			const question = open[0];
			if (!question) return null;
			const untapped = Math.max(0, topic.maxMarks * (1 - topic.factor));
			return {
				topic: topic.topic,
				label: topic.label,
				problemId: question.problemId,
				questionNumber: question.number,
				title: question.title,
				level: suggestionLevel(topic.pulseOutcome, topic.attempted, topic.solved),
				reason: suggestionReason(topic.pulseOutcome),
				note: suggestionNote(topic.pulseOutcome, untapped)
			};
		})
		.filter((suggestion): suggestion is PaperReadinessSuggestion => suggestion !== null)
		.sort((a, b) => {
			// When the strong topics alone fall short, look there first. The
			// rest of the paper still fills the remaining suggestion slots.
			if (!selectedOnTrack && selected.has(a.topic) !== selected.has(b.topic)) {
				return selected.has(a.topic) ? -1 : 1;
			}
			const topicA = topics.find((topic) => topic.topic === a.topic);
			const topicB = topics.find((topic) => topic.topic === b.topic);
			const untappedA = topicA ? topicA.maxMarks * (1 - topicA.factor) : 0;
			const untappedB = topicB ? topicB.maxMarks * (1 - topicB.factor) : 0;
			return untappedB - untappedA || a.questionNumber - b.questionNumber;
		})
		.slice(0, 3);

	return {
		targetMScore,
		projectedMScore,
		selectedProjectedMScore,
		selectedGap,
		selectedOnTrack,
		selectedTopicCount: selectedTopics.length,
		projectedDScore,
		gap,
		onTrack,
		confidence,
		topics,
		suggestions
	};
}
