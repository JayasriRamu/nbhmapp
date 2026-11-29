import {
	buildPaperReadiness,
	clampPassTarget,
	type PaperReadiness
} from './paper-readiness';
import { topicLabel } from './topic';
import type { Feedback } from './types';

export type PaperPlanPace = 'light' | 'steady' | 'deep';
export type PaperPlanCheckOutcome =
	| 'solid'
	| 'almost'
	| 'gentle'
	| 'self-reported'
	| 'already-complete';

export type PaperPlanCheck = {
	topic: string;
	outcome: PaperPlanCheckOutcome;
	correct: number;
	total: number;
};

export type PaperPlanQuestionReason =
	| 'focus'
	| 'gentle-start'
	| 'in-progress'
	| 'keep-warm';

export type PaperPlanQuestion = {
	number: number;
	problemId: string;
	title: string;
	topic: string;
	/** Open the practice entry at this ladder step when set. */
	level: number | null;
	reason: PaperPlanQuestionReason;
};

export type PaperPlanSessionKind = 'study' | 'light' | 'test';

export type PaperPlanSession = {
	/** 1-based, so the UI can say "Session 4 of 14". */
	index: number;
	kind: PaperPlanSessionKind;
	title: string;
	focus: string[];
	questions: PaperPlanQuestion[];
	note: string;
};

export type PaperPlan = {
	paperId: string;
	paperShortTitle: string;
	days: number;
	pace: PaperPlanPace;
	strongTopics: string[];
	checks: PaperPlanCheck[];
	sessions: PaperPlanSession[];
	/** Open paper questions that did not fit in this plan. */
	leftOpen: number;
	/** Learner-chosen M-Score target; 64 is 40% of the 160 maximum. */
	targetMScore: number;
	/** Readiness is optional so plans saved before this field still load. */
	readiness?: PaperReadiness;
};

export type PaperPlanRecord = {
	plan: PaperPlan;
	completedSessions: number[];
};

export type PaperPlanSummary = PaperPlanRecord & {
	nextSession: PaperPlanSession | null;
};

export type PaperPlanQuestionSource = {
	number: number;
	problemId: string;
	title: string;
	topic: string;
	cleared: boolean;
	attempted: boolean;
	/** Optional ladder counts, supplied by the paper index when available. */
	clearedCount?: number;
	levelCount?: number;
	cleared_count?: number;
	level_count?: number;
};

export type PaperPlanPaperSource = {
	id: string;
	shortTitle: string;
	questions: PaperPlanQuestionSource[];
};

export type PaperPlanSubject = {
	key: string;
	label: string;
	total: number;
	open: number;
	solved: number;
	attempted: number;
	questions: PaperPlanQuestionSource[];
	earliestOpenProblemId: string | null;
};

export type PaperPlanCheckQuestion = {
	id: string;
	problemId: string;
	level: number;
	label: string;
	kind: string;
	input: 'numeric' | 'choice' | 'boolean' | 'multi_choice' | 'text';
	prompt_md: string;
	options?: Array<{ id: string; text_md: string }>;
};

export type PaperPlanCheckTopic = {
	topic: string;
	label: string;
	problemId: string | null;
	questionNumber: number | null;
	title: string | null;
	complete: boolean;
	questions: PaperPlanCheckQuestion[];
};

export type PaperPlanCheckResult = {
	problemId: string;
	level: number;
	isCorrect: boolean;
	feedback: Feedback;
	supportMd?: string;
};

export type PaperPlanInput = {
	days: number;
	pace: PaperPlanPace;
	strongTopics: string[];
	checks: PaperPlanCheck[];
	targetMScore?: number;
};

export const PAPER_PLAN_PACES: Array<{
	key: PaperPlanPace;
	label: string;
	questions: number;
	note: string;
}> = [
	{ key: 'light', label: 'Light', questions: 1, note: 'One question a day.' },
	{ key: 'steady', label: 'Steady', questions: 2, note: 'Two questions a day.' },
	{ key: 'deep', label: 'Deep', questions: 3, note: 'Three questions a day.' }
];

export const MAX_PLAN_STRONG_TOPICS = 4;
export const MAX_PLAN_DAYS = 60;

/**
 * A deliberately small, editable foundation map. It is a gentle sequencing
 * hint, not an official prerequisite graph: when a strong-topic check is not
 * solid, the plan offers the first open question from one or two related
 * subjects before returning to the topic itself.
 */
export const FOUNDATION_TOPICS: Record<string, string[]> = {
	algebra: ['group-theory', 'number-theory'],
	'algebraic-topology': ['group-theory', 'real-analysis'],
	calculus: ['real-analysis', 'sequences'],
	combinatorics: ['number-theory', 'sequences'],
	'complex-analysis': ['real-analysis', 'calculus'],
	'differential-equations': ['calculus', 'linear-algebra'],
	'functional-analysis': ['real-analysis', 'linear-algebra'],
	'group-theory': ['number-theory', 'algebra'],
	'linear-algebra': ['sequences', 'real-analysis'],
	'measure-theory': ['real-analysis', 'calculus'],
	'number-theory': ['group-theory', 'combinatorics'],
	'real-analysis': ['sequences', 'calculus'],
	sequences: ['real-analysis', 'calculus']
};

export function paperPlanPaceCount(pace: PaperPlanPace): number {
	return PAPER_PLAN_PACES.find((entry) => entry.key === pace)?.questions ?? 2;
}

export function paperPlanPaceLabel(pace: PaperPlanPace): string {
	return PAPER_PLAN_PACES.find((entry) => entry.key === pace)?.label ?? 'Steady';
}

export function paperPlanSubjectKey(topic: string): string {
	return topic.split('/')[0]?.trim() || topic;
}

export function paperPlanSubjectLabel(topic: string): string {
	return topicLabel(paperPlanSubjectKey(topic));
}

export function isPaperPlanPace(value: string): value is PaperPlanPace {
	return value === 'light' || value === 'steady' || value === 'deep';
}

export function isPaperPlanCheckOutcome(value: unknown): value is PaperPlanCheckOutcome {
	return (
		value === 'solid' ||
		value === 'almost' ||
		value === 'gentle' ||
		value === 'self-reported' ||
		value === 'already-complete'
	);
}

export function buildPaperPlanSubjects(
	questions: PaperPlanQuestionSource[]
): PaperPlanSubject[] {
	const grouped = new Map<string, PaperPlanQuestionSource[]>();
	for (const question of questions) {
		const key = paperPlanSubjectKey(question.topic);
		const entries = grouped.get(key) ?? [];
		entries.push(question);
		grouped.set(key, entries);
	}

	return [...grouped.entries()]
		.map(([key, entries]) => {
			const open = entries.filter((question) => !question.cleared);
			return {
				key,
				label: topicLabel(key),
				total: entries.length,
				open: open.length,
				solved: entries.filter((question) => question.cleared).length,
				attempted: entries.filter((question) => question.attempted).length,
				questions: entries,
				earliestOpenProblemId: open[0]?.problemId ?? null
			};
		})
		.sort((a, b) => a.label.localeCompare(b.label));
}

export function buildPaperPlanSummary(record: PaperPlanRecord): PaperPlanSummary {
	const completed = new Set(record.completedSessions);
	const nextSession =
		record.plan.sessions.find((session) => !completed.has(session.index)) ?? null;
	return { ...record, nextSession };
}

type Candidate = PaperPlanQuestion;

function questionSort(a: PaperPlanQuestionSource, b: PaperPlanQuestionSource): number {
	// Continue a question that has already been started before opening a fresh one.
	if (a.attempted !== b.attempted) return a.attempted ? -1 : 1;
	return a.number - b.number;
}

function openBySubject(
	subjects: PaperPlanSubject[]
): Map<string, PaperPlanQuestionSource[]> {
	return new Map(
		subjects.map((subject) => [
			subject.key,
			subject.questions
				.filter((question) => !question.cleared)
				.slice()
				.sort(questionSort)
		])
	);
}

function toPlanQuestion(
	question: PaperPlanQuestionSource,
	reason: PaperPlanQuestionReason,
	level: number | null = null
): PaperPlanQuestion {
	return {
		number: question.number,
		problemId: question.problemId,
		title: question.title,
		topic: question.topic,
		level,
		reason
	};
}

function sessionFocus(questions: PaperPlanQuestion[]): string[] {
	return [...new Set(questions.map((question) => paperPlanSubjectKey(question.topic)))];
}

function sessionTitle(focus: string[]): string {
	if (focus.length === 0) return 'A light day';
	if (focus.length === 1) return topicLabel(focus[0]);
	if (focus.length === 2) return `${topicLabel(focus[0])} · ${topicLabel(focus[1])}`;
	return 'Mixed focus';
}

function sessionNote(questions: PaperPlanQuestion[]): string {
	if (questions.length === 0) return 'Rest, catch up, or revisit a question you liked.';
	if (questions.some((question) => question.reason === 'gentle-start')) {
		return 'Start with the Spark. Stop when the idea feels clear.';
	}
	if (questions.every((question) => question.reason === 'keep-warm')) {
		return 'A short keep-warm, then let the strong topic rest.';
	}
	return 'Begin wherever the ladder opens. Stop before the day feels heavy.';
}

function dedupeCandidates(candidates: Candidate[]): Candidate[] {
	const seen = new Set<string>();
	const result: Candidate[] = [];
	for (const candidate of candidates) {
		if (seen.has(candidate.problemId)) continue;
		seen.add(candidate.problemId);
		result.push(candidate);
	}
	return result;
}

/**
 * Build a deterministic, self-paced plan from the current paper progress.
 *
 * The rules are deliberately gentle:
 * - weak subjects get the first questions;
 * - a failed or partial strong-topic check puts one or two related
 *   foundations before that topic;
 * - a confirmed strong topic gets at most one keep-warm question;
 * - the last session is the full test whenever the learner has at least two
 *   days. No question is duplicated.
 */
export function generatePaperPlan(
	paper: PaperPlanPaperSource,
	input: PaperPlanInput
): PaperPlan {
	const days = Math.max(1, Math.min(MAX_PLAN_DAYS, Math.trunc(input.days)));
	const pace = isPaperPlanPace(input.pace) ? input.pace : 'steady';
	const perSession = paperPlanPaceCount(pace);
	const strongTopics = [...new Set(input.strongTopics)]
		.filter((topic) => typeof topic === 'string' && topic.trim() !== '')
		.slice(0, MAX_PLAN_STRONG_TOPICS);
	const strongSet = new Set(strongTopics);
	const checks = input.checks
		.filter((check) => strongSet.has(check.topic))
		.map((check) => ({
			topic: check.topic,
			outcome: isPaperPlanCheckOutcome(check.outcome) ? check.outcome : 'self-reported',
			correct: Math.max(0, Math.trunc(check.correct)),
			total: Math.max(0, Math.trunc(check.total))
		}));
	const checkByTopic = new Map(checks.map((check) => [check.topic, check]));

	const subjects = buildPaperPlanSubjects(paper.questions);
	const open = openBySubject(subjects);
	const weakSubjects = subjects.filter(
		(subject) => !strongSet.has(subject.key) && (open.get(subject.key)?.length ?? 0) > 0
	);
	const failedStrong = strongTopics.filter((topic) => {
		const outcome = checkByTopic.get(topic)?.outcome ?? 'self-reported';
		return outcome === 'gentle' || outcome === 'almost';
	});
	const warmStrong = strongTopics.filter((topic) => {
		const outcome = checkByTopic.get(topic)?.outcome ?? 'self-reported';
		return outcome === 'solid' || outcome === 'self-reported';
	});

	const testSessions = days >= 2 ? 1 : 0;
	const lightSessions = days >= 7 ? 1 : 0;
	const studySessions = Math.max(1, days - testSessions - lightSessions);
	const capacity = studySessions * perSession;

	// Keep a small, fair slice for the strong topics that did not feel solid.
	// The rest of the plan stays with the weak subjects.
	const strongBudget =
		failedStrong.length > 0 && capacity >= 2
			? Math.min(
					capacity,
					failedStrong.length * 3,
					Math.max(1, Math.floor(capacity * 0.4))
				)
			: 0;

	const candidates: Candidate[] = [];
	const used = new Set<string>();
	const push = (
		question: PaperPlanQuestionSource | undefined,
		reason: PaperPlanQuestionReason,
		level: number | null = null
	) => {
		if (!question || used.has(question.problemId)) return false;
		used.add(question.problemId);
		candidates.push(toPlanQuestion(question, reason, level));
		return true;
	};
	const firstOpen = (topic: string): PaperPlanQuestionSource | undefined =>
		(open.get(topic) ?? []).find((question) => !used.has(question.problemId));

	// Reserve one slot for each failed strong topic's own question before
	// spending the strong-topic budget on foundations. On a tight plan this
	// still leaves room to return to the topic after a gentle start.
	const strongReserve = Math.min(
		strongBudget,
		failedStrong.filter((topic) => firstOpen(topic)).length
	);
	const foundationBudget = Math.max(0, strongBudget - strongReserve);

	// 1. A gentler start for strong topics that did not feel solid. The first
	// pass gives every failed topic one foundation; the second pass adds the
	// related subject. Both sit before the strong topic's own question.
	let strongAdded = 0;
	for (let foundationRound = 0; foundationRound < 2; foundationRound += 1) {
		for (const topic of failedStrong) {
			if (strongAdded >= foundationBudget) break;
			const foundation = (FOUNDATION_TOPICS[topic] ?? [])[foundationRound];
			if (!foundation) continue;
			if (push(firstOpen(foundation), 'gentle-start', 1)) strongAdded += 1;
		}
	}

	// 2. Return to the strong topics themselves, lightly, while the strong
	// budget lasts.
	for (const topic of failedStrong) {
		if (strongAdded >= strongBudget) break;
		if (push(firstOpen(topic), 'focus')) strongAdded += 1;
	}

	// 3. Breadth first: one question from every weak subject.
	for (const subject of weakSubjects) {
		push(firstOpen(subject.key), 'focus');
	}

	// 4. Confirmed strong topics stay warm with one question.
	for (const topic of warmStrong) {
		push(firstOpen(topic), 'keep-warm');
	}

	// 5. Spend the remaining capacity inside the weak subjects, round-robin so
	// one large subject does not crowd out the rest.
	let weakAdded = true;
	let round = 1;
	while (weakAdded) {
		weakAdded = false;
		for (const subject of weakSubjects) {
			const questions = open.get(subject.key) ?? [];
			const next = questions[round];
			if (next && !used.has(next.problemId)) {
				push(next, next.attempted ? 'in-progress' : 'focus');
				weakAdded = true;
			}
		}
		round += 1;
		if (round > 40) break;
	}

	const selected = dedupeCandidates(candidates).slice(0, capacity);

	const sessions: PaperPlanSession[] = [];
	for (let index = 0; index < selected.length; index += perSession) {
		const questions = selected.slice(index, index + perSession);
		const focus = sessionFocus(questions);
		sessions.push({
			index: sessions.length + 1,
			kind: 'study',
			title: sessionTitle(focus),
			focus,
			questions,
			note: sessionNote(questions)
		});
	}

	// If progress leaves fewer questions than study slots, keep the remaining
	// days gentle rather than inventing filler. A longer plan also gets one
	// deliberate light day near the middle.
	while (sessions.length < studySessions) {
		sessions.push({
			index: sessions.length + 1,
			kind: 'light',
			title: 'A light day',
			focus: [],
			questions: [],
			note: 'Rest, catch up, or revisit a question you liked.'
		});
	}
	if (lightSessions > 0) {
		const insertAt = Math.floor(sessions.length / 2);
		sessions.splice(insertAt, 0, {
			index: 0,
			kind: 'light',
			title: 'A light day',
			focus: [],
			questions: [],
			note: 'Rest, catch up, or revisit a question you liked.'
		});
	}

	if (days >= 2) {
		sessions.push({
			index: 0,
			kind: 'test',
			title: 'Full test · three hours',
			focus: [],
			questions: [],
			note: 'Use the real test room. No hints, no feedback until you submit.'
		});
	}

	// Keep exactly the requested number of sessions, with the test last.
	const trimmed = sessions.slice(0, days);
	trimmed.forEach((session, index) => (session.index = index + 1));

	const totalOpen = subjects.reduce(
		(total, subject) => total + (open.get(subject.key)?.length ?? 0),
		0
	);
	const targetMScore = clampPassTarget(input.targetMScore);
	const readiness = buildPaperReadiness({
		paperId: paper.id,
		questions: paper.questions,
		checks,
		strongTopics,
		targetMScore
	});

	return {
		paperId: paper.id,
		paperShortTitle: paper.shortTitle,
		days,
		pace,
		strongTopics,
		checks,
		sessions: trimmed,
		leftOpen: Math.max(0, totalOpen - selected.length),
		targetMScore,
		readiness
	};
}

export function planQuestionHref(
	paperId: string,
	question: PaperPlanQuestion
): string {
	const base = `/problem/${question.problemId}?entry=practice&paper=${paperId}`;
	return question.level === null ? base : `${base}&level=${question.level}`;
}

export function planCheckLabel(outcome: PaperPlanCheckOutcome): string {
	if (outcome === 'solid') return 'Solid';
	if (outcome === 'almost') return 'Almost';
	if (outcome === 'gentle') return 'Gentle start';
	if (outcome === 'already-complete') return 'Already complete';
	return 'Self-reported';
}
