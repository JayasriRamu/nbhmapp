import type {
	AnswerPayload,
	PracticeResponse,
	RelatedQuestion,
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

const NUMBER_WORDS: Record<string, number> = {
	zero: 0,
	one: 1,
	two: 2,
	three: 3,
	four: 4,
	five: 5,
	six: 6,
	seven: 7,
	eight: 8,
	nine: 9,
	ten: 10
};

function parseNumber(value: unknown): number {
	if (typeof value === 'number') return value;
	if (typeof value === 'string' && value.trim() !== '') {
		const normalized = value.trim().toLowerCase();
		if (normalized in NUMBER_WORDS) return NUMBER_WORDS[normalized];
		return Number(normalized.replace(',', '.'));
	}
	return Number.NaN;
}

function normalizeText(value: string): string {
	return value
		.normalize('NFKC')
		.trim()
		.toLowerCase()
		.replace(/\s+/g, ' ')
		.replace(/[−–—]/g, '-')
		.replace(/\$/g, '')
		.replace(/\\left|\\right/g, '')
		.replace(/[{}]/g, '')
		.replace(/\s*([,;:])\s*/g, '$1')
		.replace(/\s+/g, '');
}

function stringVariants(answer: { value: string; accept?: string[] }): string[] {
	return [answer.value, ...(answer.accept ?? [])].map(normalizeText);
}

function asStringArray(value: unknown): string[] {
	if (Array.isArray(value)) {
		return value.map((entry) => String(entry).trim().toLowerCase()).filter(Boolean);
	}
	if (typeof value === 'string') {
		return value
			.split(/[\s,;]+/)
			.map((entry) => entry.trim().toLowerCase())
			.filter(Boolean);
	}
	return [];
}

function asBooleanPair(value: unknown): [boolean, boolean] | null {
	if (!Array.isArray(value) || value.length !== 2) return null;
	const first = parseBoolean(value[0]);
	const second = parseBoolean(value[1]);
	return first === null || second === null ? null : [first, second];
}

export function answerMatches(answer: AnswerPayload, response: PracticeResponse): boolean {
	switch (answer.type) {
		case 'choice':
			return (
				response.optionId === answer.value ||
				(typeof response.value === 'string' && response.value === answer.value)
			);
		case 'boolean':
			return parseBoolean(response.value) === answer.value;
		case 'boolean_pair': {
			const pair = asBooleanPair(response.value);
			return pair !== null && pair[0] === answer.value[0] && pair[1] === answer.value[1];
		}
		case 'multi_choice': {
			const picked = asStringArray(response.value).sort();
			const expected = [...answer.value].map((entry) => entry.toLowerCase()).sort();
			return picked.length === expected.length && picked.every((entry, index) => entry === expected[index]);
		}
		case 'number': {
			if (typeof response.value === 'string' && answer.accept?.length) {
				const normalized = normalizeText(response.value);
				if (answer.accept.some((entry) => normalizeText(entry) === normalized)) return true;
			}
			const numeric = parseNumber(response.value);
			return Number.isFinite(numeric) && Math.abs(numeric - answer.value) <= (answer.tolerance ?? 0);
		}
		case 'text':
		case 'expression':
		case 'set': {
			if (typeof response.value !== 'string' || response.value.trim() === '') return false;
			const normalized = normalizeText(response.value);
			return stringVariants(answer).includes(normalized);
		}
		case 'proof':
			return false;
		default:
			return false;
	}
}

export function relatedQuestionKind(
	question: RelatedQuestion
): 'mcq' | 'true_false' | 'short_answer' | 'multi_choice' {
	if (question.kind) return question.kind;
	if (question.answer.type === 'choice') return 'mcq';
	if (question.answer.type === 'boolean') return 'true_false';
	if (question.answer.type === 'multi_choice') return 'multi_choice';
	return 'short_answer';
}

export function practiceInput(
	question: RelatedQuestion
): 'numeric' | 'choice' | 'boolean' | 'multi_choice' | 'text' {
	switch (question.answer.type) {
		case 'number':
			return 'numeric';
		case 'choice':
			return 'choice';
		case 'boolean':
			return 'boolean';
		case 'multi_choice':
			return 'multi_choice';
		default:
			return 'text';
	}
}

export function responseFromValue(value: ResponseValue): PracticeResponse {
	return { value };
}
