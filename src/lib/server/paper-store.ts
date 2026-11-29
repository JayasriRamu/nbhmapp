import { randomUUID } from 'node:crypto';
import {
	computePaperScores,
	getPaperDefinition,
	paperSectionForNumber,
	PAPER_DEFINITIONS,
	type PaperDefinition,
	type PaperSectionDefinition
} from '#lib/papers';
import { isPaperAnswerPresent, scorePaperAnswer } from '#lib/paper-score';
import type {
	PaperAnswerMap,
	PaperAttemptSummary,
	PaperIndexQuestion,
	PaperResponse,
	PaperResult,
	PaperReviewItem,
	PaperSectionScore,
	PaperSession,
	Problem,
	PublicPaperQuestion,
	PublicLevel4
} from '#lib/types';
import { getDb } from './db';
import { getSummaries, toPublicLevel } from './store';

export type PublicPaper = PaperDefinition & {
	questions: PublicPaperQuestion[];
};

export type PaperIndex = PaperDefinition & {
	questions: PaperIndexQuestion[];
};

export type ActivePaperSession = {
	id: string;
	remainingSeconds: number;
	expired: boolean;
};

type PaperProblem = {
	number: number;
	problemId: string;
	title: string;
	topic: string;
	section: PaperSectionDefinition;
	level: PublicLevel4;
	fullLevel: Extract<Problem['levels'][number], { level: 4 }>;
	officialAnswerMd: string;
	question: PublicPaperQuestion;
};

type PaperSessionRow = {
	id: string;
	paper_id: string;
	status: string;
	started_at: string;
	expires_at: string;
	submitted_at: string | null;
	answers_json: string;
	score_json: string | null;
};

function remainingSeconds(expiresAt: string): number {
	return Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000));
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

function sanitizeAnswers(paper: PublicPaper, answers: PaperAnswerMap): PaperAnswerMap {
	const valid = new Set(paper.questions.map((question) => question.problemId));
	const clean: PaperAnswerMap = {};
	for (const [problemId, response] of Object.entries(answers)) {
		if (!valid.has(problemId) || !response || typeof response !== 'object') continue;
		clean[problemId] = response;
	}
	return clean;
}

async function loadPaperProblems(paper: PaperDefinition): Promise<PaperProblem[]> {
	const db = getDb();
	const result = await db.execute({
		sql: `
			SELECT id, title, topic, number, payload_json
			FROM problems
			WHERE is_real_past_paper = 1 AND exam = ? AND year = ?
			ORDER BY number
		`,
		args: [paper.exam, paper.year]
	});

	const problems: PaperProblem[] = [];
	for (const row of result.rows) {
		const problem = JSON.parse(String(row.payload_json)) as Problem;
		const number = Number(row.number ?? problem.meta.number);
		if (!Number.isInteger(number)) continue;
		const section = paperSectionForNumber(paper, number);
		if (!section) continue;
		const fullLevel = problem.levels.find((level) => level.level === 4);
		if (!fullLevel || fullLevel.level !== 4) continue;

		const level = toPublicLevel(fullLevel) as PublicLevel4;
		const input =
			level.kind === 'short_answer'
				? level.input
				: level.kind === 'mcq'
					? 'choice'
					: level.kind === 'true_false_pair'
						? 'boolean'
						: 'proof';
		const question: PublicPaperQuestion = {
			number,
			problemId: String(row.id),
			title: String(row.title),
			topic: String(row.topic),
			part: section.part,
			section: section.section,
			sectionId: section.id,
			prompt_md: level.prompt_md,
			kind: level.kind,
			input,
			options: 'options' in level ? level.options : undefined,
			assertions: 'assertions' in level ? level.assertions : undefined
		};

		problems.push({
			number,
			problemId: String(row.id),
			title: String(row.title),
			topic: String(row.topic),
			section,
			level,
			fullLevel,
			officialAnswerMd: problem.meta.official_answer_md ?? '',
			question
		});
	}

	return problems.sort((a, b) => a.number - b.number);
}

export async function getPublicPaper(paperId: string): Promise<PublicPaper | null> {
	const paper = getPaperDefinition(paperId);
	if (!paper) return null;
	const problems = await loadPaperProblems(paper);
	return { ...paper, questions: problems.map((problem) => problem.question) };
}

async function getAttemptedProblemIds(): Promise<Set<string>> {
	const db = getDb();
	const result = await db.execute(`
		SELECT DISTINCT l.problem_id
		FROM attempts a
		JOIN ladder_levels l ON l.id = a.level_id
		WHERE l.level >= 1
	`);
	return new Set(result.rows.map((row) => String(row.problem_id)));
}

export async function getPaperIndex(paperId: string): Promise<PaperIndex | null> {
	const paper = await getPublicPaper(paperId);
	if (!paper) return null;
	const [summaries, attemptedIds] = await Promise.all([
		getSummaries(),
		getAttemptedProblemIds()
	]);
	const byId = new Map(summaries.map((summary) => [summary.id, summary]));
	return {
		...paper,
		questions: paper.questions.map((question) => {
			const summary = byId.get(question.problemId);
			return {
				...question,
				level_count: summary?.level_count ?? 0,
				cleared_count: summary?.cleared_count ?? 0,
				cleared: Boolean(summary && summary.level_count > 0 && summary.cleared_count >= summary.level_count),
				attempted: attemptedIds.has(question.problemId)
			};
		})
	};
}

export async function getPastPapers(): Promise<Array<PaperDefinition & { questionCount: number }>> {
	const papers = await Promise.all(
		PAPER_DEFINITIONS.map(async (definition) => {
			const paper = await getPublicPaper(definition.id);
			return { ...definition, questionCount: paper?.questions.length ?? 0 };
		})
	);
	return papers.sort((a, b) => b.year - a.year);
}

async function getSessionRow(sessionId: string): Promise<PaperSessionRow | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT * FROM paper_sessions WHERE id = ?',
		args: [sessionId]
	});
	if (result.rows.length === 0) return null;
	const row = result.rows[0];
	return {
		id: String(row.id),
		paper_id: String(row.paper_id),
		status: String(row.status),
		started_at: String(row.started_at),
		expires_at: String(row.expires_at),
		submitted_at: row.submitted_at === null ? null : String(row.submitted_at),
		answers_json: String(row.answers_json ?? '{}'),
		score_json: row.score_json === null ? null : String(row.score_json)
	};
}

export async function getActivePaperSession(paperId: string): Promise<ActivePaperSession | null> {
	const db = getDb();
	const result = await db.execute({
		sql: `
			SELECT id, expires_at
			FROM paper_sessions
			WHERE paper_id = ? AND status = 'active'
			ORDER BY started_at DESC
			LIMIT 1
		`,
		args: [paperId]
	});
	if (result.rows.length === 0) return null;
	const id = String(result.rows[0].id);
	const expiresAt = String(result.rows[0].expires_at);
	const remaining = remainingSeconds(expiresAt);
	return { id, remainingSeconds: remaining, expired: remaining <= 0 };
}

export async function startPaperSession(paperId: string): Promise<string | null> {
	const paper = getPaperDefinition(paperId);
	if (!paper) return null;

	const active = await getActivePaperSession(paperId);
	if (active) {
		if (!active.expired) return active.id;
		// Keep the score from a session whose window has closed, then offer a
		// fresh attempt instead of reopening a timer at zero.
		await submitPaperSession(active.id);
	}

	const db = getDb();
	const id = randomUUID();
	const startedAt = new Date();
	const expiresAt = new Date(startedAt.getTime() + paper.durationMinutes * 60_000);
	await db.execute({
		sql: `
			INSERT INTO paper_sessions (id, paper_id, status, started_at, expires_at, answers_json)
			VALUES (?, ?, 'active', ?, ?, '{}')
		`,
		args: [id, paperId, startedAt.toISOString(), expiresAt.toISOString()]
	});
	return id;
}

export async function getPaperSession(sessionId: string): Promise<PaperSession | null> {
	const row = await getSessionRow(sessionId);
	if (!row) return null;
	const paper = await getPublicPaper(row.paper_id);
	if (!paper) return null;
	return {
		id: row.id,
		paperId: row.paper_id,
		status: row.status === 'submitted' ? 'submitted' : 'active',
		startedAt: row.started_at,
		expiresAt: row.expires_at,
		remainingSeconds: remainingSeconds(row.expires_at),
		answers: parseAnswers(row.answers_json),
		// The ladder title and topic are useful in practice, but they are hints in
		// an exam room. Keep them out of the test payload until the result review.
		questions: paper.questions.map((question) => ({ ...question, title: '', topic: '' }))
	};
}

export async function savePaperAnswers(
	sessionId: string,
	answers: PaperAnswerMap
): Promise<PaperAnswerMap | null> {
	const row = await getSessionRow(sessionId);
	if (!row || row.status !== 'active') return null;
	const paper = await getPublicPaper(row.paper_id);
	if (!paper) return null;
	const clean = sanitizeAnswers(paper, answers);
	const db = getDb();
	await db.execute({
		sql: 'UPDATE paper_sessions SET answers_json = ? WHERE id = ?',
		args: [JSON.stringify(clean), sessionId]
	});
	return clean;
}

function reviewItem(
	problem: PaperProblem,
	response: PaperResponse | null,
	marks: number,
	maxMarks: number,
	isCorrect: boolean,
	assertionResults?: PaperReviewItem['assertionResults']
): PaperReviewItem {
	return {
		number: problem.number,
		problemId: problem.problemId,
		title: problem.title,
		topic: problem.topic,
		sectionId: problem.section.id,
		part: problem.section.part,
		section: problem.section.section,
		prompt_md: problem.question.prompt_md,
		kind: problem.question.kind,
		options: problem.question.options,
		assertions: problem.question.assertions,
		response,
		isCorrect,
		marks,
		maxMarks,
		officialAnswerMd: problem.officialAnswerMd,
		correctAnswer: problem.fullLevel.answer,
		explanationMd: problem.fullLevel.reveal_md,
		assertionResults
	};
}

export async function submitPaperSession(
	sessionId: string,
	submittedAnswers?: PaperAnswerMap
): Promise<PaperResult | null> {
	const row = await getSessionRow(sessionId);
	if (!row) return null;
	if (row.status === 'submitted' && row.score_json) {
		return JSON.parse(row.score_json) as PaperResult;
	}

	const paper = await getPublicPaper(row.paper_id);
	if (!paper) return null;
	const answers = submittedAnswers
		? sanitizeAnswers(paper, submittedAnswers)
		: parseAnswers(row.answers_json);
	const problems = await loadPaperProblems(paper);
	const byId = new Map(problems.map((problem) => [problem.problemId, problem]));

	const sectionTotals = new Map<
		string,
		{ correct: number; attempted: number; total: number; marks: number }
	>();
	for (const section of paper.sections) {
		sectionTotals.set(section.id, { correct: 0, attempted: 0, total: 0, marks: 0 });
	}

	const review: PaperReviewItem[] = [];
	for (const question of paper.questions) {
		const problem = byId.get(question.problemId);
		if (!problem) continue;
		const response = answers[question.problemId] ?? null;
		const score = scorePaperAnswer(problem.fullLevel, problem.section, response);
		const attempted = isPaperAnswerPresent(response);
		const total = sectionTotals.get(problem.section.id);
		if (total) {
			total.total += 1;
			total.marks += score.marks;
			if (attempted) total.attempted += 1;
			if (score.isCorrect) total.correct += 1;
		}
		review.push(
			reviewItem(
				problem,
				response,
				score.marks,
				score.maxMarks,
				score.isCorrect,
				score.assertionResults
			)
		);
	}

	const sections: PaperSectionScore[] = paper.sections.map((section) => {
		const total = sectionTotals.get(section.id) ?? {
			correct: 0,
			attempted: 0,
			total: 0,
			marks: 0
		};
		return {
			id: section.id,
			label: section.label,
			part: section.part,
			section: section.section,
			correct: total.correct,
			attempted: total.attempted,
			total: total.total,
			marks: total.marks,
			maxMarks: section.maxMarks
		};
	});

	const marksBySection = Object.fromEntries(sections.map((section) => [section.id, section.marks]));
	const { mScore, dScore } = computePaperScores(paper, marksBySection);
	const submittedAt = new Date().toISOString();
	const elapsed = Math.max(
		0,
		Math.floor((Date.parse(submittedAt) - Date.parse(row.started_at)) / 1000)
	);
	const result: PaperResult = {
		sessionId,
		paperId: paper.id,
		submittedAt,
		timeUsedSeconds: Math.min(paper.durationMinutes * 60, elapsed),
		sections,
		mScore,
		dScore,
		maxMScore: paper.maxMScore,
		maxDScore: paper.maxDScore,
		attempted: sections.reduce((total, section) => total + section.attempted, 0),
		total: paper.totalQuestions,
		review
	};

	const db = getDb();
	await db.execute({
		sql: `
			UPDATE paper_sessions
			SET status = 'submitted', submitted_at = ?, answers_json = ?, score_json = ?
			WHERE id = ?
		`,
		args: [submittedAt, JSON.stringify(answers), JSON.stringify(result), sessionId]
	});
	return result;
}

export async function getPaperResult(sessionId: string): Promise<PaperResult | null> {
	const row = await getSessionRow(sessionId);
	if (!row || row.status !== 'submitted' || !row.score_json) return null;
	return JSON.parse(row.score_json) as PaperResult;
}

export async function getPaperAttempts(paperId: string): Promise<PaperAttemptSummary[]> {
	const db = getDb();
	const result = await db.execute({
		sql: `
			SELECT id, started_at, submitted_at, status, score_json
			FROM paper_sessions
			WHERE paper_id = ? AND status = 'submitted'
			ORDER BY submitted_at DESC
			LIMIT 6
		`,
		args: [paperId]
	});

	const attempts: PaperAttemptSummary[] = [];
	for (const row of result.rows) {
		let mScore: number | null = null;
		let dScore: number | null = null;
		if (row.score_json) {
			try {
				const score = JSON.parse(String(row.score_json)) as PaperResult;
				mScore = score.mScore;
				dScore = score.dScore;
			} catch {
				// Keep the attempt visible even if an older score payload is incomplete.
			}
		}
		attempts.push({
			id: String(row.id),
			startedAt: String(row.started_at),
			submittedAt: row.submitted_at === null ? null : String(row.submitted_at),
			status: String(row.status),
			mScore,
			dScore
		});
	}
	return attempts;
}
