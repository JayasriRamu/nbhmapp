import { answerMatches } from './practice';
import { isPaperAnswerPresent } from './paper-score';
import type {
	Level,
	PaperResponse,
	PracticeResponse,
	PracticeRunQuestion,
	ResponseValue
} from './types';

export function practiceRunItemId(problemId: string, level: number): string {
	return `${problemId}@${level}`;
}

export function practiceRunItemLabel(question: PracticeRunQuestion): string {
	return question.level === 4 ? `Q${question.number}` : `Q${question.number}.${question.level}`;
}

export function practiceRunModeLabel(includeWarmups: boolean): string {
	return includeWarmups ? 'Warmups + Masterstroke' : 'Masterstroke only';
}

/**
 * A small, readable time recommendation. It is only a default: the learner
 * can still choose a different preset on the start screen.
 */
export function recommendedPracticeRunDuration(
	problemCount: number,
	includeWarmups: boolean
): number {
	const perProblem = includeWarmups ? 8 : 4;
	const minimum = includeWarmups ? 30 : 15;
	const minutes = Math.max(minimum, Math.ceil((problemCount * perProblem) / 5) * 5);
	return Math.min(180, minutes);
}

export type PracticeRunItemScore = {
	isCorrect: boolean;
	autoGraded: boolean;
};

/**
 * Grade one level with the same answer matcher the ladder uses. Level 0 and
 * proof answers are not auto-graded; archive custom sets only contain graded
 * levels, but the guard keeps the run honest if a proof item ever appears.
 */
export function scorePracticeRunItem(
	level: Level,
	response: PaperResponse | null
): PracticeRunItemScore {
	if (level.level === 0 || level.answer.type === 'proof') {
		return { isCorrect: false, autoGraded: false };
	}

	const value = (
		level.answer.type === 'boolean_pair'
			? Array.isArray(response?.value)
				? response.value
				: []
			: Array.isArray(response?.value)
				? response.value.filter((entry): entry is string => typeof entry === 'string')
				: response?.value === null || response?.value === undefined
					? undefined
					: response.value
	) as ResponseValue | undefined;

	const safeResponse: PracticeResponse = {
		optionId: response?.optionId,
		value
	};

	return {
		isCorrect: isPaperAnswerPresent(response) && answerMatches(level.answer, safeResponse),
		autoGraded: true
	};
}
