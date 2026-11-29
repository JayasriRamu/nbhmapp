import {
	buildPaperReadiness,
	clampPassTarget
} from '#lib/paper-readiness';
import { randomUUID } from 'node:crypto';
import {
	buildPaperPlanSummary,
	buildPaperPlanSubjects,
	generatePaperPlan,
	isPaperPlanCheckOutcome,
	isPaperPlanPace,
	MAX_PLAN_DAYS,
	MAX_PLAN_STRONG_TOPICS,
	paperPlanSubjectKey,
	paperPlanSubjectLabel,
	type PaperPlan,
	type PaperPlanCheck,
	type PaperPlanCheckQuestion,
	type PaperPlanCheckResult,
	type PaperPlanCheckTopic,
	type PaperPlanInput,
	type PaperPlanRecord,
	type PaperPlanSummary
} from '#lib/paper-plan';
import type { Level, PracticeResponse } from '#lib/types';
import { getDb } from './db';
import { getPaperIndex } from './paper-store';
import { getProblemWithProgress, toPublicLevel } from './store';
import { gradeLevel } from './grading';

type PaperPlanRow = {
	id: string;
	paper_id: string;
	days: number;
	pace: string;
	strong_topics_json: string;
	checks_json: string;
	plan_json: string;
	completed_sessions_json: string;
	created_at: string;
	updated_at: string;
};

function parseStringArray(value: string | null | undefined): string[] {
	if (!value) return [];
	try {
		const parsed = JSON.parse(value) as unknown;
		return Array.isArray(parsed)
			? parsed.filter((entry): entry is string => typeof entry === 'string')
			: [];
	} catch {
		return [];
	}
}

function parseNumberArray(value: string | null | undefined): number[] {
	if (!value) return [];
	try {
		const parsed = JSON.parse(value) as unknown;
		return Array.isArray(parsed)
			? parsed
					.filter((entry): entry is number => Number.isInteger(entry))
					.filter((entry) => entry > 0)
			: [];
	} catch {
		return [];
	}
}

function parsePlan(value: string): PaperPlan | null {
	try {
		const parsed = JSON.parse(value) as Partial<PaperPlan>;
		if (
			!parsed ||
			typeof parsed !== 'object' ||
			typeof parsed.paperId !== 'string' ||
			typeof parsed.days !== 'number' ||
			!Array.isArray(parsed.sessions)
		) {
			return null;
		}
		return {
			...(parsed as PaperPlan),
			targetMScore: clampPassTarget(parsed.targetMScore)
		};
	} catch {
		return null;
	}
}

function rowToRecord(row: PaperPlanRow): PaperPlanRecord | null {
	const plan = parsePlan(row.plan_json);
	if (!plan) return null;
	return {
		plan,
		completedSessions: parseNumberArray(row.completed_sessions_json)
	};
}

export async function getPaperPlanRecord(paperId: string): Promise<PaperPlanRecord | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT * FROM paper_plans WHERE paper_id = ?',
		args: [paperId]
	});
	if (result.rows.length === 0) return null;
	return rowToRecord(result.rows[0] as unknown as PaperPlanRow);
}

export async function getLatestPaperPlanRecord(): Promise<PaperPlanRecord | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT * FROM paper_plans ORDER BY updated_at DESC LIMIT 1'
	});
	if (result.rows.length === 0) return null;
	return rowToRecord(result.rows[0] as unknown as PaperPlanRow);
}

export async function getPaperPlanSummary(paperId: string): Promise<PaperPlanSummary | null> {
	const record = await getPaperPlanRecord(paperId);
	if (!record) return null;
	return withCurrentReadiness(record);
}

export async function getLatestPaperPlanSummary(): Promise<PaperPlanSummary | null> {
	const record = await getLatestPaperPlanRecord();
	if (!record) return null;
	return withCurrentReadiness(record);
}

/**
 * Refresh readiness from the learner's current ladder progress instead of
 * showing the snapshot taken when the plan was saved. The stored plan remains
 * the fallback when the paper is no longer in the archive.
 */
async function withCurrentReadiness(record: PaperPlanRecord): Promise<PaperPlanSummary> {
	const paper = await getPaperIndex(record.plan.paperId);
	if (!paper) return buildPaperPlanSummary(record);
	const targetMScore = clampPassTarget(record.plan.targetMScore);
	const readiness = buildPaperReadiness({
		paperId: paper.id,
		questions: paper.questions,
		checks: record.plan.checks ?? [],
		strongTopics: record.plan.strongTopics ?? [],
		targetMScore
	});
	return buildPaperPlanSummary({
		plan: {
			...record.plan,
			targetMScore,
			readiness
		},
		completedSessions: record.completedSessions
	});
}

function normalizeChecks(
	checks: unknown,
	strongTopics: string[]
): PaperPlanCheck[] {
	if (!Array.isArray(checks)) return [];
	const allowed = new Set(strongTopics);
	return checks
		.filter((entry): entry is PaperPlanCheck => Boolean(entry && typeof entry === 'object'))
		.filter((entry) => allowed.has(entry.topic))
		.map((entry) => ({
			topic: entry.topic,
			outcome: isPaperPlanCheckOutcome(entry.outcome) ? entry.outcome : 'self-reported',
			correct: Math.max(0, Math.trunc(Number(entry.correct) || 0)),
			total: Math.max(0, Math.trunc(Number(entry.total) || 0))
		}));
}

export function normalizePaperPlanInput(
	body: Partial<PaperPlanInput> | null | undefined
): PaperPlanInput | null {
	if (!body) return null;
	const days = Math.trunc(Number(body.days));
	if (!Number.isInteger(days) || days < 1 || days > MAX_PLAN_DAYS) return null;
	if (typeof body.pace !== 'string' || !isPaperPlanPace(body.pace)) return null;
	const strongTopics = Array.isArray(body.strongTopics)
		? [...new Set(body.strongTopics.filter((entry): entry is string => typeof entry === 'string'))]
				.map((entry) => paperPlanSubjectKey(entry))
				.slice(0, MAX_PLAN_STRONG_TOPICS)
		: [];
	return {
		days,
		pace: body.pace,
		strongTopics,
		checks: normalizeChecks(body.checks, strongTopics),
		targetMScore: clampPassTarget(body.targetMScore)
	};
}

export async function previewPaperPlan(
	paperId: string,
	input: PaperPlanInput
): Promise<PaperPlan | null> {
	const paper = await getPaperIndex(paperId);
	if (!paper) return null;
	const available = new Set(
		buildPaperPlanSubjects(paper.questions).map((subject) => subject.key)
	);
	if (input.strongTopics.some((topic) => !available.has(topic))) return null;
	return generatePaperPlan(paper, input);
}

export async function savePaperPlan(
	paperId: string,
	input: PaperPlanInput
): Promise<PaperPlanRecord | null> {
	const paper = await getPaperIndex(paperId);
	if (!paper) return null;
	const available = new Set(
		buildPaperPlanSubjects(paper.questions).map((subject) => subject.key)
	);
	if (input.strongTopics.some((topic) => !available.has(topic))) return null;
	const plan = generatePaperPlan(paper, input);
	const now = new Date().toISOString();
	const db = getDb();
	await db.execute({
		sql: `
			INSERT INTO paper_plans (
				id, paper_id, days, pace, strong_topics_json, checks_json,
				plan_json, completed_sessions_json, created_at, updated_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, '[]', ?, ?)
			ON CONFLICT(paper_id) DO UPDATE SET
				days = excluded.days,
				pace = excluded.pace,
				strong_topics_json = excluded.strong_topics_json,
				checks_json = excluded.checks_json,
				plan_json = excluded.plan_json,
				completed_sessions_json = '[]',
				updated_at = excluded.updated_at
		`,
		args: [
			randomUUID(),
			paperId,
			plan.days,
			plan.pace,
			JSON.stringify(plan.strongTopics),
			JSON.stringify(plan.checks),
			JSON.stringify(plan),
			now,
			now
		]
	});
	return { plan, completedSessions: [] };
}

export async function markPaperPlanSession(
	paperId: string,
	sessionIndex: number,
	completed: boolean
): Promise<PaperPlanRecord | null> {
	const record = await getPaperPlanRecord(paperId);
	if (!record) return null;
	if (!record.plan.sessions.some((session) => session.index === sessionIndex)) return null;

	const set = new Set(record.completedSessions);
	if (completed) set.add(sessionIndex);
	else set.delete(sessionIndex);
	const next = [...set].sort((a, b) => a - b);
	const db = getDb();
	await db.execute({
		sql: `
			UPDATE paper_plans
			SET completed_sessions_json = ?, updated_at = ?
			WHERE paper_id = ?
		`,
		args: [JSON.stringify(next), new Date().toISOString(), paperId]
	});
	return { plan: record.plan, completedSessions: next };
}

export async function deletePaperPlan(paperId: string): Promise<boolean> {
	const db = getDb();
	const result = await db.execute({
		sql: 'DELETE FROM paper_plans WHERE paper_id = ?',
		args: [paperId]
	});
	return Number(result.rowsAffected ?? 0) > 0;
}

function levelInput(level: Level): PaperPlanCheckQuestion['input'] {
	if (level.level === 1) return 'boolean';
	if (level.kind === 'mcq') return 'choice';
	if (level.kind === 'short_answer') {
		return level.answer.type === 'number' ? 'numeric' : 'text';
	}
	return 'text';
}

/**
 * Build the public pulse-check questions for the selected strong subjects.
 * Answers and feedback are never attached here; only /api/.../plan/check
 * grades a response.
 */
export async function getPaperPlanCheckTopics(
	paperId: string,
	topics: string[]
): Promise<PaperPlanCheckTopic[] | null> {
	const paper = await getPaperIndex(paperId);
	if (!paper) return null;

	const available = new Set(buildPaperPlanSubjects(paper.questions).map((subject) => subject.key));
	const unique = [...new Set(topics.map((topic) => paperPlanSubjectKey(topic)))];
	if (unique.length === 0 || unique.length > MAX_PLAN_STRONG_TOPICS) return null;
	if (unique.some((topic) => !available.has(topic))) return null;

	const result: PaperPlanCheckTopic[] = [];
	for (const topic of unique) {
		const label = paperPlanSubjectLabel(topic);
		const questions = paper.questions
			.filter((question) => paperPlanSubjectKey(question.topic) === topic && !question.cleared)
			.sort((a, b) => a.number - b.number);
		const first = questions[0];
		if (!first) {
			result.push({
				topic,
				label,
				problemId: null,
				questionNumber: null,
				title: null,
				complete: true,
				questions: []
			});
			continue;
		}

		const problem = await getProblemWithProgress(first.problemId);
		if (!problem) {
			result.push({
				topic,
				label,
				problemId: first.problemId,
				questionNumber: first.number,
				title: first.title,
				complete: true,
				questions: []
			});
			continue;
		}

		const warm = problem.levels
			.filter((level) => level.level === 1 || level.level === 2)
			.sort((a, b) => a.level - b.level);
		const levels = warm.length > 0 ? warm : problem.levels.filter((level) => level.level < 4).slice(0, 2);

		result.push({
			topic,
			label,
			problemId: first.problemId,
			questionNumber: first.number,
			title: first.title,
			complete: false,
			questions: levels.map((level) => {
				const publicLevel = toPublicLevel(level);
				return {
					id: `${first.problemId}:${level.level}`,
					problemId: first.problemId,
					level: level.level,
					label: level.label,
					kind: level.kind,
					input: levelInput(level),
					prompt_md: publicLevel.prompt_md,
					options:
						publicLevel.kind === 'mcq'
							? publicLevel.options.map((option) => ({
									id: option.id,
									text_md: option.text_md
								}))
							: undefined
				};
			})
		});
	}

	return result;
}

/**
 * Grade one pulse-check response. This is intentionally read-only: it never
 * records an attempt or touches ladder progress, angles, sparks, or tests.
 */
export async function gradePaperPlanCheck(
	paperId: string,
	problemId: string,
	levelNumber: number,
	response: PracticeResponse
): Promise<PaperPlanCheckResult | null> {
	const paper = await getPaperIndex(paperId);
	if (!paper) return null;
	if (!paper.questions.some((question) => question.problemId === problemId)) return null;

	const problem = await getProblemWithProgress(problemId);
	const level = problem?.levels.find((entry) => entry.level === levelNumber);
	if (!level || level.level < 1 || level.level > 3) return null;

	const graded = gradeLevel(level, response);
	return {
		problemId,
		level: levelNumber,
		isCorrect: graded.isCorrect,
		feedback: graded.feedback,
		supportMd: graded.supportMd
	};
}
