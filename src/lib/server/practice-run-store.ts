import { randomUUID } from 'node:crypto';
import { isPaperAnswerPresent } from '#lib/paper-score';
import { practiceRunItemId, scorePracticeRunItem } from '#lib/practice-run';
import type {
	ActivePracticeRun,
	Assertion,
	Level,
	PaperAnswerMap,
	PaperOption,
	PracticeRunLevelScore,
	PracticeRunQuestion,
	PracticeRunResult,
	PracticeRunReviewItem,
	PracticeRunSession,
	PracticeRunTopicScore,
	Problem
} from '#lib/types';
import { getDb } from './db';
import { getCustomPracticeSet } from './practice-set-store';

type PracticeRunRow = {
	id: string;
	set_id: string;
	set_title: string;
	question_ids_json: string;
	include_warmups: number;
	duration_minutes: number;
	status: string;
	started_at: string;
	expires_at: string;
	submitted_at: string | null;
	answers_json: string;
	result_json: string | null;
};

type GradedLevel = Exclude<Level, { level: 0 }>;

type RunItem = {
	question: PracticeRunQuestion;
	level: GradedLevel;
	problem: Problem;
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

function parseAnswers(value: string | null | undefined): PaperAnswerMap {
	if (!value) return {};
	try {
		const parsed = JSON.parse(value) as unknown;
		return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
			? (parsed as PaperAnswerMap)
			: {};
	} catch {
		return {};
	}
}

function remainingSeconds(expiresAt: string): number {
	return Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000));
}

function sanitizeAnswers(
	validItemIds: Set<string>,
	answers: PaperAnswerMap
): PaperAnswerMap {
	const clean: PaperAnswerMap = {};
	for (const [itemId, response] of Object.entries(answers)) {
		if (!validItemIds.has(itemId) || !response || typeof response !== 'object') continue;
		clean[itemId] = response;
	}
	return clean;
}

async function getRunRow(runId: string): Promise<PracticeRunRow | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT * FROM practice_runs WHERE id = ?',
		args: [runId]
	});
	if (result.rows.length === 0) return null;
	return result.rows[0] as unknown as PracticeRunRow;
}

async function loadProblemsByIds(questionIds: string[]): Promise<Problem[]> {
	if (questionIds.length === 0) return [];
	const db = getDb();
	const placeholders = questionIds.map(() => '?').join(', ');
	const result = await db.execute({
		sql: `SELECT id, payload_json FROM problems WHERE id IN (${placeholders})`,
		args: questionIds
	});
	const byId = new Map<string, Problem>();
	for (const row of result.rows) {
		try {
			byId.set(String(row.id), JSON.parse(String(row.payload_json)) as Problem);
		} catch {
			// Ignore a malformed snapshot item rather than breaking the run.
		}
	}
	return questionIds
		.map((id) => byId.get(id))
		.filter((problem): problem is Problem => Boolean(problem));
}

function levelsForRun(problem: Problem, includeWarmups: boolean): GradedLevel[] {
	const wanted = includeWarmups ? [1, 2, 3, 4] : [4];
	return wanted
		.map((level) => problem.levels.find((entry) => entry.level === level))
		.filter((level): level is GradedLevel => level !== undefined && level.level > 0);
}

function optionsForLevel(level: GradedLevel): PaperOption[] | undefined {
	if (!('options' in level) || !level.options) return undefined;
	return level.options.map(({ id, text_md }) => ({ id, text_md }));
}

function assertionsForLevel(level: GradedLevel): Assertion[] | undefined {
	return 'assertions' in level ? level.assertions : undefined;
}

function questionForLevel(problem: Problem, level: GradedLevel): PracticeRunQuestion {
	let kind: PracticeRunQuestion['kind'];
	let input: PracticeRunQuestion['input'];
	let options: PaperOption[] | undefined;
	let assertions: Assertion[] | undefined;

	if (level.level === 1) {
		kind = 'true_false';
		input = 'boolean';
	} else if (level.level === 2) {
		kind = 'mcq';
		input = 'choice';
		options = optionsForLevel(level);
	} else if (level.level === 3) {
		if (level.kind === 'mcq') {
			kind = 'mcq';
			input = 'choice';
			options = optionsForLevel(level);
		} else {
			kind = 'short_answer';
			input = 'numeric';
		}
	} else if (level.kind === 'mcq') {
		kind = 'mcq';
		input = 'choice';
		options = optionsForLevel(level);
	} else if (level.kind === 'true_false_pair') {
		kind = 'true_false_pair';
		input = 'boolean';
		assertions = assertionsForLevel(level);
	} else if (level.kind === 'proof') {
		kind = 'proof';
		input = 'proof';
	} else {
		kind = 'short_answer';
		input =
			level.answer.type === 'multi_choice'
				? 'multi_choice'
				: level.answer.type === 'number'
					? 'numeric'
					: 'text';
		options = optionsForLevel(level);
	}

	return {
		itemId: practiceRunItemId(problem.id, level.level),
		problemId: problem.id,
		level: level.level,
		levelLabel: level.label,
		number: problem.meta.number ?? 0,
		year: problem.meta.year ?? 0,
		title: problem.card.title,
		topic: problem.meta.topic,
		prompt_md: level.prompt_md,
		kind,
		input,
		options,
		assertions
	};
}

function buildRunItems(problems: Problem[], includeWarmups: boolean): RunItem[] {
	const items: RunItem[] = [];
	for (const problem of problems) {
		for (const level of levelsForRun(problem, includeWarmups)) {
			items.push({ question: questionForLevel(problem, level), level, problem });
		}
	}
	return items;
}

function explanationForLevel(level: GradedLevel): string {
	if (level.level === 4) return level.reveal_md;
	return level.support_md;
}

function conceptForLevel(level: GradedLevel): string | undefined {
	return 'concept_md' in level ? level.concept_md : undefined;
}

function sourceForLevel(level: GradedLevel): string | undefined {
	return 'source_md' in level ? level.source_md : undefined;
}

export async function getActivePracticeRun(setId: string): Promise<ActivePracticeRun | null> {
	const db = getDb();
	const result = await db.execute({
		sql: `
			SELECT id, include_warmups, duration_minutes, expires_at
			FROM practice_runs
			WHERE set_id = ? AND status = 'active'
			ORDER BY started_at DESC
			LIMIT 1
		`,
		args: [setId]
	});
	if (result.rows.length === 0) return null;
	const row = result.rows[0];
	const remaining = remainingSeconds(String(row.expires_at));
	return {
		id: String(row.id),
		includeWarmups: Boolean(row.include_warmups),
		durationMinutes: Number(row.duration_minutes),
		remainingSeconds: remaining,
		expired: remaining <= 0
	};
}

export async function startPracticeRun(
	setId: string,
	includeWarmups: boolean,
	durationMinutes: number
): Promise<string | null> {
	const set = await getCustomPracticeSet(setId);
	if (!set || set.questionIds.length === 0) return null;
	const problems = await loadProblemsByIds(set.questionIds);
	if (problems.length === 0) return null;

	const active = await getActivePracticeRun(setId);
	if (active) {
		if (!active.expired) return active.id;
		await submitPracticeRun(active.id);
	}

	const db = getDb();
	const id = randomUUID();
	const startedAt = new Date();
	const duration = Math.min(180, Math.max(5, Math.trunc(durationMinutes)));
	const expiresAt = new Date(startedAt.getTime() + duration * 60_000);
	await db.execute({
		sql: `
			INSERT INTO practice_runs (
				id, set_id, set_title, question_ids_json, include_warmups,
				duration_minutes, status, started_at, expires_at, answers_json
			) VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, '{}')
		`,
		args: [
			id,
			set.id,
			set.title,
			JSON.stringify(set.questionIds),
			includeWarmups ? 1 : 0,
			duration,
			startedAt.toISOString(),
			expiresAt.toISOString()
		]
	});
	return id;
}

export async function getPracticeRun(runId: string): Promise<PracticeRunSession | null> {
	const row = await getRunRow(runId);
	if (!row) return null;
	const problems = await loadProblemsByIds(parseStringArray(row.question_ids_json));
	const items = buildRunItems(problems, Boolean(row.include_warmups));
	return {
		id: row.id,
		setId: row.set_id,
		setTitle: row.set_title,
		status: row.status === 'submitted' ? 'submitted' : 'active',
		includeWarmups: Boolean(row.include_warmups),
		durationMinutes: Number(row.duration_minutes),
		startedAt: row.started_at,
		expiresAt: row.expires_at,
		remainingSeconds: remainingSeconds(row.expires_at),
		answers: parseAnswers(row.answers_json),
		questions: items.map((item) => item.question)
	};
}

export async function savePracticeRunAnswers(
	runId: string,
	answers: PaperAnswerMap
): Promise<PaperAnswerMap | null> {
	const row = await getRunRow(runId);
	if (!row || row.status !== 'active') return null;
	const problems = await loadProblemsByIds(parseStringArray(row.question_ids_json));
	const items = buildRunItems(problems, Boolean(row.include_warmups));
	const valid = new Set(items.map((item) => item.question.itemId));
	const clean = sanitizeAnswers(valid, answers);
	const db = getDb();
	await db.execute({
		sql: 'UPDATE practice_runs SET answers_json = ? WHERE id = ?',
		args: [JSON.stringify(clean), runId]
	});
	return clean;
}

export async function submitPracticeRun(
	runId: string,
	submittedAnswers?: PaperAnswerMap
): Promise<PracticeRunResult | null> {
	const row = await getRunRow(runId);
	if (!row) return null;
	if (row.status === 'submitted' && row.result_json) {
		return JSON.parse(row.result_json) as PracticeRunResult;
	}

	const problems = await loadProblemsByIds(parseStringArray(row.question_ids_json));
	const items = buildRunItems(problems, Boolean(row.include_warmups));
	const valid = new Set(items.map((item) => item.question.itemId));
	const answers = sanitizeAnswers(
		valid,
		submittedAnswers && typeof submittedAnswers === 'object'
			? submittedAnswers
			: parseAnswers(row.answers_json)
	);

	const levelTotals = new Map<
		number,
		{ level: 1 | 2 | 3 | 4; label: string; correct: number; attempted: number; total: number }
	>();
	const topicTotals = new Map<
		string,
		{ topic: string; subject: string; subtopic: string; correct: number; attempted: number; total: number }
	>();
	const review: PracticeRunReviewItem[] = [];
	let correct = 0;
	let attempted = 0;

	for (const item of items) {
		const response = answers[item.question.itemId] ?? null;
		const score = scorePracticeRunItem(item.level, response);
		const isAttempted = isPaperAnswerPresent(response);

		const levelTotal = levelTotals.get(item.question.level) ?? {
			level: item.question.level,
			label: item.question.levelLabel,
			correct: 0,
			attempted: 0,
			total: 0
		};
		levelTotal.total += 1;
		if (isAttempted) levelTotal.attempted += 1;
		if (score.isCorrect) levelTotal.correct += 1;
		levelTotals.set(item.question.level, levelTotal);

		const [subject = item.question.topic, subtopic = item.question.topic] =
			item.question.topic.split('/');
		const topicTotal = topicTotals.get(item.question.topic) ?? {
			topic: item.question.topic,
			subject,
			subtopic,
			correct: 0,
			attempted: 0,
			total: 0
		};
		topicTotal.total += 1;
		if (isAttempted) topicTotal.attempted += 1;
		if (score.isCorrect) topicTotal.correct += 1;
		topicTotals.set(item.question.topic, topicTotal);

		if (isAttempted) attempted += 1;
		if (score.isCorrect) correct += 1;

		review.push({
			...item.question,
			response,
			isCorrect: score.isCorrect,
			autoGraded: score.autoGraded,
			correctAnswer: item.level.answer,
			explanationMd: explanationForLevel(item.level),
			conceptMd: conceptForLevel(item.level),
			sourceMd: sourceForLevel(item.level)
		});
	}

	const byLevel: PracticeRunLevelScore[] = [...levelTotals.values()].sort(
		(a, b) => a.level - b.level
	);
	const byTopic: PracticeRunTopicScore[] = [...topicTotals.values()].sort(
		(a, b) => a.subject.localeCompare(b.subject) || a.subtopic.localeCompare(b.subtopic)
	);

	const submittedAt = new Date().toISOString();
	const elapsed = Math.max(
		0,
		Math.floor((Date.parse(submittedAt) - Date.parse(row.started_at)) / 1000)
	);
	const result: PracticeRunResult = {
		runId,
		setId: row.set_id,
		setTitle: row.set_title,
		includeWarmups: Boolean(row.include_warmups),
		submittedAt,
		timeUsedSeconds: Math.min(Number(row.duration_minutes) * 60, elapsed),
		durationMinutes: Number(row.duration_minutes),
		correct,
		attempted,
		total: items.length,
		byLevel,
		byTopic,
		review
	};

	const db = getDb();
	await db.execute({
		sql: `
			UPDATE practice_runs
			SET status = 'submitted', submitted_at = ?, answers_json = ?, result_json = ?
			WHERE id = ?
		`,
		args: [submittedAt, JSON.stringify(answers), JSON.stringify(result), runId]
	});
	return result;
}

export async function getPracticeRunResult(runId: string): Promise<PracticeRunResult | null> {
	const row = await getRunRow(runId);
	if (!row?.result_json) return null;
	try {
		return JSON.parse(row.result_json) as PracticeRunResult;
	} catch {
		return null;
	}
}

export async function discardPracticeRun(runId: string): Promise<boolean> {
	const db = getDb();
	const result = await db.execute({
		sql: "DELETE FROM practice_runs WHERE id = ? AND status = 'active'",
		args: [runId]
	});
	return result.rowsAffected > 0;
}
