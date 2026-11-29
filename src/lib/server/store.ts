import { answerMatches, relatedQuestionKind, practiceInput } from '#lib/practice';
import type {
	Angle,
	AngleFinishResult,
	AttemptResponse,
	AttemptResult,
	Badge,
	Level,
	Level4,
	LevelProgress,
	Mood,
	NextScene,
	PlanItem,
	PlanResponse,
	PortfolioEntry,
	PracticeCheckResult,
	PracticeResponse,
	Problem,
	ProblemReveal,
	ProblemSummary,
	ProblemWithProgress,
	Prerequisite,
	PrerequisiteCheckResult,
	PublicAngle,
	PublicLevel,
	PublicPracticeQuestion,
	PublicPracticeSet,
	PublicPrerequisite,
	PublicProblem,
	RelatedQuestion,
	Remedy,
	Revelation,
	VerifiedPractice
} from '#lib/types';
import { getDb } from './db';
import { gradeLevel } from './grading';
import { deleteStoredProofFiles, proofForLevel } from './proofs';

function toNumber(value: unknown): number {
	if (typeof value === 'number') return value;
	if (typeof value === 'bigint') return Number(value);
	return Number(value ?? 0);
}

function iconOf(payloadJson: unknown): string | undefined {
	try {
		const card = (JSON.parse(String(payloadJson)) as Problem).card;
		return card?.icon;
	} catch {
		return undefined;
	}
}

export async function getSummaries(): Promise<ProblemSummary[]> {
	const db = getDb();
	const result = await db.execute(`
		SELECT
			p.id,
			p.title,
			p.blurb_md,
			p.topic,
			p.difficulty,
			p.payload_json,
			CASE WHEN p.is_real_past_paper = 1 THEN 'archive' ELSE 'rehearsal' END AS badge,
			COUNT(l.id) AS level_count,
			COALESCE(SUM(CASE WHEN pr.status = 'cleared' THEN 1 ELSE 0 END), 0) AS cleared_count,
			COALESCE(SUM(CASE WHEN l.level = 4 AND pr.status = 'cleared' THEN 1 ELSE 0 END), 0) AS masterstrokes,
			COALESCE(SUM(
				CASE WHEN pr.status = 'cleared'
					THEN CASE l.level WHEN 0 THEN 10 WHEN 4 THEN 40 ELSE 20 END
					ELSE 0
				END
			), 0) AS sparks
		FROM problems p
		JOIN ladder_levels l ON l.problem_id = p.id
		LEFT JOIN progress pr ON pr.level_id = l.id
		GROUP BY p.id
		ORDER BY p.topic
	`);

	return result.rows.map((row) => ({
		id: String(row.id),
		title: String(row.title),
		blurb_md: String(row.blurb_md),
		topic: String(row.topic),
		difficulty: String(row.difficulty),
		badge: String(row.badge) as Badge,
		icon: iconOf(row.payload_json),
		level_count: toNumber(row.level_count),
		cleared_count: toNumber(row.cleared_count),
		masterstrokes: toNumber(row.masterstrokes),
		sparks: toNumber(row.sparks)
	}));
}

/**
 * Choose the next problem for the post-solve loop. Prefer the same topic, then
 * any unfinished problem, and finally return null when the map is quiet.
 */
export async function getNextScene(currentId: string): Promise<NextScene | null> {
	const summaries = await getSummaries();
	const current = summaries.find((summary) => summary.id === currentId);
	const unfinished = summaries.filter(
		(summary) => summary.id !== currentId && summary.cleared_count < summary.level_count
	);

	const next =
		(current
			? unfinished.find((summary) => summary.topic === current.topic)
			: undefined) ?? unfinished[0];

	return next
		? { id: next.id, title: next.title, topic: next.topic, badge: next.badge }
		: null;
}

export async function getProgressForProblem(problemId: string): Promise<LevelProgress[]> {
	const db = getDb();
	const result = await db.execute({
		sql: `
			SELECT l.level, COALESCE(pr.status, 'locked') AS status,
			       COALESCE(pr.attempts_count, 0) AS attempts_count
			FROM ladder_levels l
			LEFT JOIN progress pr ON pr.level_id = l.id
			WHERE l.problem_id = ?
			ORDER BY l.level
		`,
		args: [problemId]
	});

	return result.rows.map((row) => ({
		level: toNumber(row.level),
		status: String(row.status) as LevelProgress['status'],
		attempts_count: toNumber(row.attempts_count)
	}));
}

export async function getLevelById(levelId: string): Promise<Level | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT payload_json FROM ladder_levels WHERE id = ?',
		args: [levelId]
	});
	if (result.rows.length === 0) return null;
	return JSON.parse(String(result.rows[0].payload_json)) as Level;
}

export async function getProblemWithProgress(problemId: string): Promise<ProblemWithProgress | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT payload_json FROM problems WHERE id = ?',
		args: [problemId]
	});

	if (result.rows.length === 0) return null;

	const problem = JSON.parse(String(result.rows[0].payload_json)) as Problem;
	const stored = await getProgressForProblem(problemId);
	const byLevel = new Map(stored.map((entry) => [entry.level, entry]));

	const progress: LevelProgress[] = problem.levels.map((level) => {
		const stored = byLevel.get(level.level);
		return (
			stored ?? {
				level: level.level,
				status: level.level === 0 ? 'available' : 'locked',
				attempts_count: 0
			}
		);
	});

	return { ...problem, progress };
}

function toPublicPrerequisite(prerequisite: Prerequisite): PublicPrerequisite {
	return {
		id: prerequisite.id,
		label_md: prerequisite.label_md,
		teach_md: prerequisite.teach_md,
		source_md: prerequisite.source_md,
		visual_id: prerequisite.visual_id,
		probes: prerequisite.probes.map((probe) => ({
			id: probe.id,
			prompt_md: probe.prompt_md,
			kind: probe.kind,
			input:
				probe.answer.type === 'choice'
					? 'choice'
					: probe.answer.type === 'boolean'
						? 'boolean'
						: probe.answer.type === 'number'
							? 'numeric'
							: 'text',
			options: probe.options
		}))
	};
}

export function toPublicLevel(level: Level): PublicLevel {
	if (level.level === 0) {
		return {
			level: 0,
			kind: 'choice_bridge',
			label: level.label,
			graded: false,
			thread_md: level.thread_md,
			prompt_md: level.prompt_md,
			visual_id: level.visual_id,
			options: level.options.map(({ id, label_md, payload }) => ({ id, label_md, payload }))
		};
	}

	if (level.level === 1) {
		return {
			level: 1,
			kind: 'true_false',
			label: level.label,
			graded: true,
			thread_md: level.thread_md,
			prompt_md: level.prompt_md,
			concept_md: level.concept_md,
			source_md: level.source_md,
			clue_md: level.clue_md,
			visual_id: level.visual_id,
			prerequisite: level.prerequisite ? toPublicPrerequisite(level.prerequisite) : undefined
		};
	}

	if (level.level === 2) {
		return {
			level: 2,
			kind: 'mcq',
			label: level.label,
			graded: true,
			thread_md: level.thread_md,
			prompt_md: level.prompt_md,
			options: level.options.map(({ id, text_md }) => ({ id, text_md })),
			concept_md: level.concept_md,
			source_md: level.source_md,
			clue_md: level.clue_md,
			visual_id: level.visual_id,
			prerequisite: level.prerequisite ? toPublicPrerequisite(level.prerequisite) : undefined
		};
	}

	if (level.level === 3 && level.kind === 'short_answer') {
		return {
			level: 3,
			kind: 'short_answer',
			label: level.label,
			graded: true,
			thread_md: level.thread_md,
			prompt_md: level.prompt_md,
			concept_md: level.concept_md,
			source_md: level.source_md,
			clue_md: level.clue_md,
			visual_id: level.visual_id,
			prerequisite: level.prerequisite ? toPublicPrerequisite(level.prerequisite) : undefined
		};
	}

	if (level.level === 3) {
		return {
			level: 3,
			kind: 'mcq',
			label: level.label,
			graded: true,
			thread_md: level.thread_md,
			prompt_md: level.prompt_md,
			options: level.options.map(({ id, text_md }) => ({ id, text_md })),
			concept_md: level.concept_md,
			source_md: level.source_md,
			clue_md: level.clue_md,
			visual_id: level.visual_id,
			prerequisite: level.prerequisite ? toPublicPrerequisite(level.prerequisite) : undefined
		};
	}

	if (level.kind === 'mcq') {
		return {
			level: 4,
			kind: 'mcq',
			label: level.label,
			graded: true,
			masterstroke: true,
			thread_md: level.thread_md,
			visual_id: level.visual_id,
			prompt_md: level.prompt_md,
			clue_md: level.clue_md,
			options: level.options.map(({ id, text_md }) => ({ id, text_md }))
		};
	}

	if (level.kind === 'short_answer') {
		const input =
			level.answer.type === 'multi_choice'
				? 'multi_choice'
				: level.answer.type === 'number'
					? 'numeric'
					: 'text';
		return {
			level: 4,
			kind: 'short_answer',
			label: level.label,
			graded: true,
			masterstroke: true,
			thread_md: level.thread_md,
			visual_id: level.visual_id,
			prompt_md: level.prompt_md,
			clue_md: level.clue_md,
			input,
			options: level.options?.map(({ id, text_md }) => ({ id, text_md }))
		};
	}

	if (level.kind === 'true_false_pair') {
		return {
			level: 4,
			kind: 'true_false_pair',
			label: level.label,
			graded: true,
			masterstroke: true,
			thread_md: level.thread_md,
			visual_id: level.visual_id,
			prompt_md: level.prompt_md,
			clue_md: level.clue_md,
			assertions: level.assertions
		};
	}

	return {
		level: 4,
		kind: 'proof',
		label: level.label,
		graded: true,
		masterstroke: true,
		thread_md: level.thread_md,
		visual_id: level.visual_id,
		prompt_md: level.prompt_md,
		clue_md: level.clue_md,
		proof: { max_bytes: 10 * 1024 * 1024, accepts: ['application/pdf', 'image/png', 'image/jpeg'] }
	};
}

/**
 * The client only ever receives prompts, public options and progress.
 * Answer keys, option feedback, support notes, reveals and provenance
 * stay server-side until /api/attempts has graded a response.
 */
export async function getPublicProblem(problemId: string): Promise<PublicProblem | null> {
	const problem = await getProblemWithProgress(problemId);
	if (!problem) return null;

	return {
		id: problem.id,
		card: problem.card,
		meta: {
			topic: problem.meta.topic,
			difficulty: problem.meta.difficulty,
			badge: problem.meta.is_real_past_paper ? 'archive' : 'rehearsal',
			leanVerification: problem.meta.verification?.status
		},
		levels: problem.levels.map(toPublicLevel),
		progress: problem.progress
	};
}

/**
 * The reveal is allowed to leave the server only after the final problem has
 * actually cleared. This lets the ladder's phase rail reopen the reveal later
 * without keeping it in the always-public problem payload.
 */
export async function getProblemReveal(problemId: string): Promise<ProblemReveal | null> {
	const problem = await getProblemWithProgress(problemId);
	if (!problem) return null;

	const finale = problem.progress.find((entry) => entry.level === 4);
	if (finale?.status !== 'cleared') return null;

	const level = problem.levels.find((entry) => entry.level === 4);
	if (!level || level.level !== 4) return null;

	return {
		revelation: buildRevelation(problem, level),
		promptMd: level.prompt_md,
		portfolioPromptMd: level.portfolio_prompt_md,
		practice: await getVerifiedPractice(problemId),
		nextScene: await getNextScene(problemId)
	};
}

function toPublicPracticeQuestion(question: RelatedQuestion): PublicPracticeQuestion {
	return {
		id: question.id,
		concept_md: question.concept_md,
		source_md: question.source_md,
		prompt_md: question.prompt_md,
		kind: relatedQuestionKind(question),
		input: practiceInput(question),
		options: question.options,
		visual_id: question.visual_id
	};
}

function finishInput(angle: Angle): PublicAngle['finish']['input'] {
	switch (angle.finish.answer.type) {
		case 'choice':
			return 'choice';
		case 'boolean':
			return 'boolean';
		case 'multi_choice':
			return 'multi_choice';
		case 'number':
			return 'numeric';
		default:
			return 'text';
	}
}

function toPublicAngle(angle: Angle, index: number, count: number): PublicAngle {
	return {
		id: angle.id,
		label_md: angle.label_md,
		why_md: angle.why_md,
		source_md: angle.source_md,
		guidance: angle.guidance,
		finish: {
			prompt_md: angle.finish.prompt_md,
			kind: angle.finish.kind,
			input: finishInput(angle),
			options: angle.finish.options
		},
		index,
		count
	};
}

/**
 * Pick one curated angle and its exactly-three problems. The angle path is not a
 * bank: the three problems are the detour, and the finish card is the last move.
 */
export function selectAnglePractice(
	problem: Problem,
	options: { angleId?: string; excludeAngleIds?: string[]; excludeQuestionIds?: string[] } = {}
): PublicPracticeSet | null {
	const angles = problem.angles ?? [];
	if (angles.length === 0) return null;

	const excludedAngles = new Set(options.excludeAngleIds ?? []);
	const excludedQuestions = new Set(options.excludeQuestionIds ?? []);
	const angleIsExcluded = (candidate: Angle) =>
		excludedAngles.has(candidate.id) ||
		(candidate.question_ids.length > 0 &&
			candidate.question_ids.every((questionId) => excludedQuestions.has(questionId)));

	let angle = options.angleId
		? angles.find((candidate) => candidate.id === options.angleId)
		: undefined;
	if (angle && angleIsExcluded(angle)) angle = undefined;
	if (!angle) angle = angles.find((candidate) => !angleIsExcluded(candidate));
	if (!angle && excludedAngles.size === 0 && excludedQuestions.size === 0) angle = angles[0];
	if (!angle) return null;

	const bank = problem.related_questions ?? [];
	const byId = new Map(bank.map((question) => [question.id, question]));
	const questions = angle.question_ids
		.map((questionId) => byId.get(questionId))
		.filter((question): question is RelatedQuestion => Boolean(question));
	if (questions.length === 0) return null;

	const index = angles.findIndex((candidate) => candidate.id === angle.id);
	return {
		concept_md: angle.label_md,
		source_md: angle.source_md,
		questions: questions.map(toPublicPracticeQuestion),
		angle: toPublicAngle(angle, index, angles.length)
	};
}

/**
 * Choose three questions from the curated bank. Prefer the current concept,
 * then the rest of the same problem's bank. `excludeIds` lets the client ask
 * for a genuinely fresh set after a miss.
 */
export function selectPracticeSet(
	problem: Problem,
	options: { concept?: string; source?: string; excludeIds?: string[] } = {}
): PublicPracticeSet | null {
	const bank = problem.related_questions ?? [];
	if (bank.length === 0) return null;

	const count = Math.min(3, bank.length);
	const exclude = new Set(options.excludeIds ?? []);
	const concept = options.concept?.trim();
	const conceptPool = concept ? bank.filter((question) => question.concept_md === concept) : bank;

	let candidates: RelatedQuestion[];
	if (conceptPool.length > 0 && conceptPool.length < count) {
		// Keep a smaller concept-specific pool first, then fill from the same bank.
		const matched = conceptPool.filter((question) => !exclude.has(question.id));
		const matchedIds = new Set(matched.map((question) => question.id));
		const rest = bank.filter(
			(question) => !exclude.has(question.id) && !matchedIds.has(question.id)
		);
		candidates = [...matched, ...rest];
	} else {
		const preferred = conceptPool.length >= count ? conceptPool : bank;
		candidates = preferred.filter((question) => !exclude.has(question.id));
	}
	if (candidates.length < count) {
		candidates = bank.filter((question) => !exclude.has(question.id));
	}
	if (candidates.length < count && exclude.size > 0) {
		// Everything has been seen at least once. Rotate through the bank so the
		// next set is still different from the current one.
		const lastSeen = Math.max(
			...Array.from(exclude).map((id) => bank.findIndex((question) => question.id === id))
		);
		const offset = Number.isFinite(lastSeen) && lastSeen >= 0 ? lastSeen + 1 : 0;
		candidates = [...bank.slice(offset), ...bank.slice(0, offset)];
	}
	if (candidates.length === 0) candidates = bank;

	const chosen: PublicPracticeQuestion[] = [];
	for (let index = 0; index < count; index += 1) {
		const question = candidates[index % candidates.length];
		chosen.push(toPublicPracticeQuestion(question));
	}

	const first = chosen[0];
	return {
		concept_md: concept || first?.concept_md || problem.meta.topic,
		source_md: options.source || first?.source_md || problem.meta.source_attribution,
		questions: chosen
	};
}

async function hasWrongAttempt(problemId: string, levelNumber: number): Promise<boolean> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT 1 FROM attempts WHERE level_id = ? AND is_correct = 0 LIMIT 1',
		args: [`${problemId}:${levelNumber}`]
	});
	return result.rows.length > 0;
}

async function hasAnyWrongAttempt(problemId: string): Promise<boolean> {
	const db = getDb();
	const result = await db.execute({
		sql: `
			SELECT 1
			FROM attempts a
			JOIN ladder_levels l ON l.id = a.level_id
			WHERE l.problem_id = ? AND a.is_correct = 0
			LIMIT 1
		`,
		args: [problemId]
	});
	return result.rows.length > 0;
}

function nextStageAngleId(problem: Problem): string | undefined {
	return problem.next_stage?.angle_id ?? problem.angles?.[0]?.id;
}

export async function getPracticeSet(
	problemId: string,
	levelNumber: number,
	excludeIds: string[] = [],
	options: { angleId?: string; excludeAngleIds?: string[] } = {}
): Promise<PublicPracticeSet | null> {
	if (!(await hasWrongAttempt(problemId, levelNumber))) return null;

	const problem = await getProblemWithProgress(problemId);
	if (!problem) return null;

	if (problem.angles?.length) {
		return selectAnglePractice(problem, {
			angleId: options.angleId ?? nextStageAngleId(problem),
			excludeAngleIds: options.excludeAngleIds,
			excludeQuestionIds: excludeIds
		});
	}

	const level = problem.levels.find((entry) => entry.level === levelNumber);
	const concept = level && 'concept_md' in level ? level.concept_md : undefined;
	const source = level && 'source_md' in level ? level.source_md : undefined;
	return selectPracticeSet(problem, { concept, source, excludeIds });
}

export async function checkPracticeAnswer(
	problemId: string,
	questionId: string,
	response: PracticeResponse,
	levelNumber?: number
): Promise<PracticeCheckResult | null> {
	if (levelNumber !== undefined && !(await hasWrongAttempt(problemId, levelNumber))) {
		return null;
	}

	const problem = await getProblemWithProgress(problemId);
	const question = problem?.related_questions?.find((entry) => entry.id === questionId);
	if (!question) return null;

	return {
		questionId: question.id,
		isCorrect: answerMatches(question.answer, response),
		answer: question.answer,
		explanation_md: question.explanation_md,
		concept_md: question.concept_md,
		source_md: question.source_md,
		lean_theorem: question.lean_theorem,
		lean_statement_md: question.lean_statement_md
	};
}

export async function checkPrerequisiteProbe(
	problemId: string,
	levelNumber: number,
	probeId: string,
	response: PracticeResponse
): Promise<PrerequisiteCheckResult | null> {
	const problem = await getProblemWithProgress(problemId);
	const level = problem?.levels.find((entry) => entry.level === levelNumber);
	if (!level || !('prerequisite' in level) || !level.prerequisite) return null;
	const probe = level.prerequisite.probes.find((entry) => entry.id === probeId);
	if (!probe) return null;
	return {
		probeId: probe.id,
		isCorrect: answerMatches(probe.answer, response),
		answer: probe.answer,
		explanation_md: probe.explanation_md
	};
}

export async function checkAngleFinish(
	problemId: string,
	angleId: string,
	response: PracticeResponse,
	progress: { hintsUsed?: number; independentCorrect?: number; guidedCorrect?: number } = {}
): Promise<AngleFinishResult | null> {
	if (!(await hasAnyWrongAttempt(problemId))) return null;

	const problem = await getProblemWithProgress(problemId);
	const angle = problem?.angles?.find((candidate) => candidate.id === angleId);
	if (!problem || !angle) return null;

	const isCorrect = answerMatches(angle.finish.answer, response);
	const hintsUsed = Math.min(9, Math.max(0, Math.trunc(progress.hintsUsed ?? 0)));
	const independentCorrect = Math.min(
		3,
		Math.max(0, Math.trunc(progress.independentCorrect ?? 0))
	);
	const guidedCorrect = Math.min(3, Math.max(0, Math.trunc(progress.guidedCorrect ?? 0)));

	const db = getDb();
	await db.execute({
		sql: `
			INSERT INTO angle_progress (
				problem_id, angle_id, status, hints_used, independent_correct,
				guided_correct, finish_correct, updated_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
			ON CONFLICT(problem_id, angle_id) DO UPDATE SET
				status = CASE WHEN excluded.status = 'complete' THEN 'complete' ELSE angle_progress.status END,
				hints_used = MAX(angle_progress.hints_used, excluded.hints_used),
				independent_correct = MAX(angle_progress.independent_correct, excluded.independent_correct),
				guided_correct = MAX(angle_progress.guided_correct, excluded.guided_correct),
				finish_correct = CASE WHEN excluded.finish_correct = 1 THEN 1 ELSE angle_progress.finish_correct END,
				updated_at = excluded.updated_at
		`,
		args: [
			problemId,
			angleId,
			isCorrect ? 'complete' : 'guided',
			hintsUsed,
			independentCorrect,
			guidedCorrect,
			isCorrect ? 1 : 0
		]
	});

	return {
		isCorrect,
		answer: angle.finish.answer,
		explanation_md: angle.finish.explanation_md,
		summary: {
			status: isCorrect ? 'complete' : 'guided',
			hints_used: hintsUsed,
			independent_correct: independentCorrect,
			guided_correct: guidedCorrect,
			finish_correct: isCorrect
		}
	};
}

export async function recordAngleRating(
	problemId: string,
	angleId: string,
	rating: number | null
): Promise<boolean> {
	if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 3)) return false;
	if (!(await hasAnyWrongAttempt(problemId))) return false;

	const problem = await getProblemWithProgress(problemId);
	if (!problem?.angles?.some((angle) => angle.id === angleId)) return false;

	const db = getDb();
	await db.execute({
		sql: `
			INSERT INTO angle_progress (problem_id, angle_id, status, rating, updated_at)
			VALUES (?, ?, 'guided', ?, datetime('now'))
			ON CONFLICT(problem_id, angle_id) DO UPDATE SET
				rating = excluded.rating,
				updated_at = excluded.updated_at
		`,
		args: [problemId, angleId, rating]
	});
	return true;
}

export type AngleProgressRow = {
	problemId: string;
	angleId: string;
	status: string;
	hintsUsed: number;
	independentCorrect: number;
	guidedCorrect: number;
	finishCorrect: boolean;
	rating: number | null;
	updatedAt: string;
};

export async function getAngleProgress(problemId: string): Promise<AngleProgressRow[]> {
	const db = getDb();
	const result = await db.execute({
		sql: `
			SELECT problem_id, angle_id, status, hints_used, independent_correct,
			       guided_correct, finish_correct, rating, updated_at
			FROM angle_progress
			WHERE problem_id = ?
			ORDER BY updated_at
		`,
		args: [problemId]
	});
	return result.rows.map((row) => ({
		problemId: String(row.problem_id),
		angleId: String(row.angle_id),
		status: String(row.status),
		hintsUsed: toNumber(row.hints_used),
		independentCorrect: toNumber(row.independent_correct),
		guidedCorrect: toNumber(row.guided_correct),
		finishCorrect: toNumber(row.finish_correct) === 1,
		rating: row.rating === null ? null : toNumber(row.rating),
		updatedAt: String(row.updated_at)
	}));
}

/**
 * Practice is a post-reveal artifact. It contains answer keys, so it must
 * never be attached to a public problem or served before the finale clears.
 */
export async function getVerifiedPractice(problemId: string): Promise<VerifiedPractice | null> {
	const problem = await getProblemWithProgress(problemId);
	if (!problem?.related_questions?.length) return null;

	const finale = problem.progress.find((entry) => entry.level === 4);
	if (finale?.status !== 'cleared') return null;

	return {
		verification: problem.meta.verification,
		angles: problem.angles ?? [],
		questions: problem.related_questions
	};
}

export async function getPortfolio(): Promise<PortfolioEntry[]> {
	const db = getDb();
	const result = await db.execute(`
		SELECT pe.problem_id, pe.reflection, pe.created_at, p.title, p.topic,
		       CASE WHEN p.is_real_past_paper = 1 THEN 'archive' ELSE 'rehearsal' END AS badge
		FROM portfolio_entries pe
		JOIN problems p ON p.id = pe.problem_id
		ORDER BY pe.created_at DESC
	`);

	return result.rows.map((row) => ({
		problemId: String(row.problem_id),
		title: String(row.title),
		topic: String(row.topic),
		badge: String(row.badge) as Badge,
		reflection: String(row.reflection),
		createdAt: String(row.created_at)
	}));
}

export async function saveReflection(problemId: string, reflection: string): Promise<void> {
	const db = getDb();
	await db.execute({
		sql: `
			INSERT INTO portfolio_entries (problem_id, reflection)
			VALUES (?, ?)
			ON CONFLICT(problem_id) DO UPDATE SET reflection = excluded.reflection
		`,
		args: [problemId, reflection]
	});
}

export async function recordSession(mood: Mood): Promise<void> {
	const db = getDb();
	await db.execute({
		sql: 'INSERT INTO energy_sessions (mood) VALUES (?)',
		args: [mood]
	});
}

/**
 * Return the ladder to its seeded starting state without touching content.
 * Every problem's Door opens; every warmup and finale is locked again.
 */
export async function resetProgress(): Promise<void> {
	const db = getDb();
	await deleteStoredProofFiles();
	await db.batch(
		[
			{ sql: 'DELETE FROM proof_submissions', args: [] },
			{ sql: 'DELETE FROM angle_progress', args: [] },
			{ sql: 'DELETE FROM paper_plans', args: [] },
			{ sql: 'DELETE FROM paper_sessions', args: [] },
			{ sql: 'DELETE FROM practice_runs', args: [] },
			{ sql: 'DELETE FROM practice_sets', args: [] },
			{ sql: 'DELETE FROM attempts', args: [] },
			{ sql: 'DELETE FROM portfolio_entries', args: [] },
			{ sql: 'DELETE FROM energy_sessions', args: [] },
			{ sql: 'DELETE FROM hint_cache', args: [] },
			{ sql: 'DELETE FROM progress', args: [] },
			{
				sql: `
					INSERT INTO progress (level_id, status)
					SELECT id, CASE WHEN level = 0 THEN 'available' ELSE 'locked' END
					FROM ladder_levels
				`,
				args: []
			}
		],
		'write'
	);
}

export async function getPlan(mood: Mood): Promise<PlanResponse> {
	const db = getDb();
	const result = await db.execute(`
		SELECT l.problem_id, l.level, l.label, p.title, p.topic,
		       COALESCE(pr.status, 'locked') AS status
		FROM ladder_levels l
		JOIN problems p ON p.id = l.problem_id
		LEFT JOIN progress pr ON pr.level_id = l.id
		ORDER BY p.topic, l.level
	`);

	type Row = { level: number; label: string; status: string };
	const grouped = new Map<string, { title: string; topic: string; levels: Row[] }>();

	for (const row of result.rows) {
		const problemId = String(row.problem_id);
		const entry = grouped.get(problemId) ?? {
			title: String(row.title),
			topic: String(row.topic),
			levels: []
		};
		entry.levels.push({
			level: toNumber(row.level),
			label: String(row.label),
			status: String(row.status)
		});
		grouped.set(problemId, entry);
	}

	const items: PlanItem[] = [];

	for (const [problemId, entry] of grouped) {
		const next = entry.levels.find((level) => level.status !== 'cleared');
		const completed = entry.levels.every((level) => level.status === 'cleared');

		if (mood === 'chill') {
			if (completed) {
				items.push({
					problemId,
					title: entry.title,
					topic: entry.topic,
					level: 4,
					levelLabel: 'Masterstroke gallery',
					reason: 'Chill session — revisit a solved Masterstroke and tend the reflection.'
				});
			} else if (next && next.level === 0) {
				items.push({
					problemId,
					title: entry.title,
					topic: entry.topic,
					level: 0,
					levelLabel: next.label,
					reason: 'Chill session — a single quiet step to begin.'
				});
			} else if (next) {
				const review = entry.levels.find((level) => level.level === next.level - 1);
				if (review) {
					items.push({
						problemId,
						title: entry.title,
						topic: entry.topic,
						level: review.level,
						levelLabel: review.label,
						reason: 'Chill session — revisit a solved step and let it settle.'
					});
				}
			}
			continue;
		}

		if (completed) continue;

		if (mood === 'high') {
			items.push({
				problemId,
				title: entry.title,
				topic: entry.topic,
				level: next?.level ?? 0,
				levelLabel: next?.label ?? 'The Door',
				reason:
					next && next.level >= 2
						? 'High energy — the Masterstroke is within reach.'
						: 'High energy — clear the bridge and climb.'
			});
		} else {
			const target =
				next && next.level <= 3
					? next
					: entry.levels.find((level) => level.level === 0) ?? next;
			if (target) {
				items.push({
					problemId,
					title: entry.title,
					topic: entry.topic,
					level: target.level,
					levelLabel: target.label,
					reason:
						next && next.level <= 3
							? 'Moderate focus — one clean step at a time.'
							: 'Moderate focus — a short re-entry before the leap.'
				});
			}
		}
	}

	return { mood, items: items.slice(0, 3) };
}

function errorClassesOf(level: Level): string[] {
	if (level.kind === 'choice_bridge') return [];
	if (
		level.kind === 'true_false' ||
		level.kind === 'short_answer' ||
		level.kind === 'true_false_pair' ||
		level.kind === 'proof'
	) {
		return [level.feedback.incorrect.error_class].filter(
			(value): value is string => typeof value === 'string'
		);
	}
	return level.options
		.map((option) => option.feedback.error_class)
		.filter((value): value is string => typeof value === 'string');
}

function findRemedy(problem: Problem, errorClass: string | null): Remedy | undefined {
	if (!errorClass) return undefined;

	for (const candidate of problem.levels) {
		if (candidate.level < 1 || candidate.level > 3) continue;
		if (errorClassesOf(candidate).includes(errorClass)) {
			return {
				level: candidate.level,
				label: candidate.label,
				reason: 'One short problem that unlocks the next take.'
			};
		}
	}

	const fallback = problem.levels.find((candidate) => candidate.level === 2);
	if (!fallback) return undefined;
	return {
		level: 2,
		label: fallback.label,
		reason: 'One short problem to reset the idea before the next take.'
	};
}

function buildRevelation(problem: Problem, level: Level4): Revelation {
	const meta = problem.meta;
	const provenance = meta.is_real_past_paper
		? `${meta.exam}${meta.year ? ` ${meta.year}` : ''}${
				meta.number ? `, Question ${meta.number}` : ''
			}. ${meta.source_attribution}`
		: 'Rehearsal cut — written for this app, not reproduced from a past paper. The reasoning you used is the real thing.';

	return {
		eyebrow: 'The reveal',
		headline_md: meta.is_real_past_paper
			? 'You just solved a real NBHM question.'
			: 'You just solved a problem built in the exact shape of an NBHM question.',
		body_md: level.reveal_md,
		provenance_md: provenance
	};
}

async function openLevels(problemId: string, levels: number[]): Promise<void> {
	const db = getDb();
	for (const level of levels) {
		await db.execute({
			sql: `
				INSERT INTO progress (level_id, status)
				VALUES (?, 'available')
				ON CONFLICT(level_id) DO UPDATE SET
					status = CASE WHEN progress.status = 'locked' THEN 'available' ELSE progress.status END
			`,
			args: [`${problemId}:${level}`]
		});
	}
}

/**
 * A paper-practice visit starts at the first question. On the first recorded
 * answer, settle the ungraded Door the same way the “I’ve got this” shortcut
 * does, so the ladder stays coherent for later map visits. The Door earns no
 * attempt; the learner gets the normal cleared-Door spark.
 */
async function settlePracticeEntry(problemId: string): Promise<void> {
	const db = getDb();
	await db.execute({
		sql: `
			INSERT INTO progress (level_id, status, attempts_count, cleared_at)
			VALUES (?, 'cleared', 0, ?)
			ON CONFLICT(level_id) DO UPDATE SET
				status = 'cleared',
				cleared_at = COALESCE(progress.cleared_at, excluded.cleared_at)
		`,
		args: [`${problemId}:0`, new Date().toISOString()]
	});
	await openLevels(problemId, [1, 2, 3]);
}

export async function recordAttempt(
	levelId: string,
	response: AttemptResponse,
	context: { entry?: 'practice' } = {}
): Promise<AttemptResult | null> {
	const db = getDb();
	const levelRow = await db.execute({
		sql: 'SELECT problem_id, level, payload_json FROM ladder_levels WHERE id = ?',
		args: [levelId]
	});

	if (levelRow.rows.length === 0) return null;

	const problemId = String(levelRow.rows[0].problem_id);
	const levelNumber = toNumber(levelRow.rows[0].level);
	const level = JSON.parse(String(levelRow.rows[0].payload_json)) as Level;
	const problemRow = await db.execute({
		sql: 'SELECT payload_json FROM problems WHERE id = ?',
		args: [problemId]
	});
	const problem =
		problemRow.rows.length > 0
			? (JSON.parse(String(problemRow.rows[0].payload_json)) as Problem)
			: null;

	if (context.entry === 'practice') await settlePracticeEntry(problemId);

	let proofValid: boolean | undefined;
	if (level.kind === 'proof') {
		const proof = response.proofId
			? await proofForLevel(response.proofId, levelId)
			: null;
		proofValid = proof?.status === 'self_checked';
	}

	const grade = gradeLevel(level, response, { proofValid });

	await db.execute({
		sql: `
			INSERT INTO attempts (level_id, response_json, is_correct, error_class)
			VALUES (?, ?, ?, ?)
		`,
		args: [
			levelId,
			JSON.stringify(response),
			grade.isCorrect ? 1 : 0,
			grade.feedback.error_class
		]
	});

	if (grade.isCorrect) {
		await db.execute({
			sql: `
				INSERT INTO progress (level_id, status, attempts_count, cleared_at)
				VALUES (?, 'cleared', 1, ?)
				ON CONFLICT(level_id) DO UPDATE SET
					status = 'cleared',
					attempts_count = progress.attempts_count + 1,
					cleared_at = COALESCE(progress.cleared_at, excluded.cleared_at)
			`,
			args: [levelId, new Date().toISOString()]
		});

		if (grade.shortcut) {
			await openLevels(problemId, [1, 2, 3, 4]);
		} else if (levelNumber === 0) {
			await openLevels(problemId, [1, 2, 3]);
		} else if (levelNumber >= 1 && levelNumber <= 3) {
			const warmups = await getProgressForProblem(problemId);
			const cleared = [1, 2, 3].every(
				(value) => warmups.find((entry) => entry.level === value)?.status === 'cleared'
			);
			if (cleared) await openLevels(problemId, [4]);
		} else {
			await db.execute({
				sql: `INSERT OR IGNORE INTO portfolio_entries (problem_id, reflection) VALUES (?, '')`,
				args: [problemId]
			});
		}
	} else {
		await db.execute({
			sql: `
				INSERT INTO progress (level_id, status, attempts_count)
				VALUES (?, 'available', 1)
				ON CONFLICT(level_id) DO UPDATE SET
					status = CASE WHEN progress.status = 'locked' THEN 'available' ELSE progress.status END,
					attempts_count = progress.attempts_count + 1
			`,
			args: [levelId]
		});
	}

	let remedy: Remedy | undefined;
	if (!grade.isCorrect && levelNumber === 4 && problem) {
		remedy = findRemedy(problem, grade.feedback.error_class);
		if (remedy) await openLevels(problemId, [remedy.level]);
	}

	let practiceSet: PublicPracticeSet | undefined;
	if (!grade.isCorrect && problem) {
		const angleId = grade.feedback.angle_id ?? nextStageAngleId(problem);
		practiceSet = selectAnglePractice(problem, { angleId }) ?? undefined;
	}

	const revelation =
		grade.isCorrect && levelNumber === 4 && problem && level.level === 4
			? buildRevelation(problem, level)
			: undefined;

	const progress = await getProgressForProblem(problemId);

	let nextLevel: number | null = null;
	if (grade.isCorrect) {
		if (grade.shortcut) {
			nextLevel = 4;
		} else if (levelNumber === 0) {
			nextLevel = 1;
		} else if (levelNumber >= 1 && levelNumber <= 3) {
			nextLevel =
				[1, 2, 3].find(
					(value) => progress.find((entry) => entry.level === value)?.status !== 'cleared'
				) ?? 4;
		}
	}

	// Only the post-solve response may carry the next problem or the verified
	// practice set. Page loads before the reveal must not expose either.
	const nextScene = revelation ? ((await getNextScene(problemId)) ?? undefined) : undefined;
	const practice = revelation ? ((await getVerifiedPractice(problemId)) ?? undefined) : undefined;

	return {
		levelId,
		level: levelNumber,
		problemId,
		...grade,
		cleared: grade.isCorrect,
		nextLevel,
		progress,
		remedy,
		revelation,
		practice,
		practiceSet,
		nextScene
	};
}

export async function countProblems(): Promise<number> {
	const db = getDb();
	const result = await db.execute('SELECT COUNT(*) AS n FROM problems');
	return toNumber(result.rows[0]?.n);
}
