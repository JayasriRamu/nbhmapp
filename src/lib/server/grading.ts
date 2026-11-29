import { answerMatches } from '#lib/practice';
import type { AttemptResponse, Feedback, GradeResult, Level } from '#lib/types';

const BRIDGE_FEEDBACK: Feedback = {
	error_class: null,
	validation: 'A gentle start — the ladder is warm.',
	refinement: null,
	guiding_question: 'Ready for the first spark?'
};

const READY_FEEDBACK: Feedback = {
	error_class: null,
	validation: 'You know the ground. The final problem is open.',
	refinement: null,
	guiding_question: 'What is the one idea you expect to use?'
};

const SAFE_FEEDBACK: Feedback = {
	error_class: 'unmapped-response',
	validation: 'Thank you for trying that step.',
	refinement: 'Let us re-read the question together and look at the boundary.',
	guiding_question: 'What is the one detail in the statement that decides the answer?'
};

function withReveal(level: Level, result: GradeResult): GradeResult {
	if (level.level !== 4) return result;
	return {
		...result,
		revealMd: result.isCorrect ? level.reveal_md : undefined,
		portfolioPromptMd: result.isCorrect ? level.portfolio_prompt_md : undefined
	};
}

/**
 * Grade one level deterministically. No LLM, no network, no hidden state.
 * Every branch returns the three-part gentle feedback contract.
 *
 * `proofValid` is supplied only by the server after it has checked that a
 * proof submission belongs to this level and was explicitly self-checked.
 */
export function gradeLevel(
	level: Level,
	response: AttemptResponse,
	context: { proofValid?: boolean } = {}
): GradeResult {
	if (level.kind === 'choice_bridge') {
		const option = level.options.find((candidate) => candidate.id === response.optionId);
		if (option?.payload.type === 'ready') {
			return { isCorrect: true, feedback: READY_FEEDBACK, shortcut: true };
		}
		return { isCorrect: true, feedback: BRIDGE_FEEDBACK };
	}

	if (level.kind === 'true_false') {
		const isCorrect = answerMatches(level.answer, response);
		return {
			isCorrect,
			feedback: isCorrect ? level.feedback.correct : level.feedback.incorrect,
			supportMd: level.support_md
		};
	}

	if (level.kind === 'true_false_pair') {
		const isCorrect = answerMatches(level.answer, response);
		return withReveal(level, {
			isCorrect,
			feedback: isCorrect ? level.feedback.correct : level.feedback.incorrect,
			supportMd: level.support_md
		});
	}

	if (level.kind === 'proof') {
		const isCorrect = context.proofValid === true && response.proofSelfChecked === true;
		return withReveal(level, {
			isCorrect,
			feedback: isCorrect ? level.feedback.correct : level.feedback.incorrect,
			supportMd: level.support_md
		});
	}

	if (level.kind === 'short_answer') {
		const isCorrect = answerMatches(level.answer, response);
		return withReveal(level, {
			isCorrect,
			feedback: isCorrect ? level.feedback.correct : level.feedback.incorrect,
			supportMd: level.support_md
		});
	}

	// The remaining kinds are single-choice MCQs (Levels 2, 3, and 4).
	const option = level.options.find((candidate) => candidate.id === response.optionId);
	const supportMd = 'support_md' in level ? level.support_md : undefined;
	if (!option) {
		return withReveal(level, { isCorrect: false, feedback: SAFE_FEEDBACK, supportMd });
	}

	const isCorrect = option.id === level.answer.value;
	return withReveal(level, {
		isCorrect,
		feedback: option.feedback,
		supportMd
	});
}

/** Guard used by tests and the seed step: no harsh rejection language. */
export function isGentle(text: string): boolean {
	return !/\b(wrong|incorrect|error|failed|failure|bad|shame)\b/i.test(text);
}

export function feedbackStrings(feedback: Feedback): string[] {
	return [feedback.validation, feedback.refinement ?? '', feedback.guiding_question];
}
