import { answerMatches } from './practice';
import type { PaperSectionDefinition } from './papers';
import type {
	Level4,
	PaperAssertionResult,
	PaperResponse,
	PaperResponseValue,
	PracticeResponse,
	ResponseValue
} from './types';

const TRUE_WORDS = new Set(['true', 't', 'yes', 'y', '1']);
const FALSE_WORDS = new Set(['false', 'f', 'no', 'n', '0']);

function parseBoolean(value: unknown): boolean | null {
	if (value === true || value === false) return value;
	if (typeof value === 'string') {
		const normalized = value.trim().toLowerCase();
		if (TRUE_WORDS.has(normalized)) return true;
		if (FALSE_WORDS.has(normalized)) return false;
	}
	return null;
}

function valueIsPresent(value: PaperResponseValue | undefined): boolean {
	if (value === null || value === undefined) return false;
	if (typeof value === 'string') return value.trim() !== '';
	if (Array.isArray(value)) {
		return value.some((entry) => entry !== null && entry !== undefined && String(entry).trim() !== '');
	}
	return true;
}

export function isPaperAnswerPresent(response: PaperResponse | null | undefined): boolean {
	if (!response) return false;
	if (typeof response.optionId === 'string' && response.optionId.trim() !== '') return true;
	return valueIsPresent(response.value);
}

export type PaperQuestionScore = {
	isCorrect: boolean;
	marks: number;
	maxMarks: number;
	assertionResults?: PaperAssertionResult[];
};

/**
 * Score one official Masterstroke with the paper's own rules. True/false
 * questions are scored assertion by assertion; the short-answer sections never
 * take marks away for a missing or different answer.
 */
export function scorePaperAnswer(
	level: Level4,
	section: PaperSectionDefinition,
	response: PaperResponse | null
): PaperQuestionScore {
	const pair =
		section.format === 'true_false' &&
		level.kind === 'true_false_pair' &&
		level.answer.type === 'boolean_pair';

	if (pair) {
		const values = Array.isArray(response?.value) ? response.value : [];
		const assertionResults: PaperAssertionResult[] = level.answer.value.map(
			(expected, index) => {
				const actual = parseBoolean(values[index]);
				const correct = actual !== null && actual === expected;
				return {
					index,
					response: actual,
					correct,
					marks: actual === null ? 0 : correct ? section.marksCorrect : section.marksIncorrect
				};
			}
		);
		return {
			isCorrect: assertionResults.every((entry) => entry.correct),
			marks: assertionResults.reduce((total, entry) => total + entry.marks, 0),
			maxMarks: level.assertions.length * section.marksCorrect,
			assertionResults
		};
	}

	const present = isPaperAnswerPresent(response);
	const value: ResponseValue | undefined = Array.isArray(response?.value)
		? response.value.filter((entry): entry is string => typeof entry === 'string')
		: response?.value === null || response?.value === undefined
			? undefined
			: response.value;
	const safeResponse: PracticeResponse = {
		optionId: response?.optionId,
		value
	};
	const isCorrect = present && answerMatches(level.answer, safeResponse);
	return {
		isCorrect,
		marks: isCorrect ? section.marksCorrect : 0,
		maxMarks: section.marksCorrect
	};
}
