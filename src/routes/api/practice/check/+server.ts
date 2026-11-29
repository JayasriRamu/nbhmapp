import { error, json } from '@sveltejs/kit';
import { checkPracticeAnswer } from '#lib/server/store';
import type { ResponseValue } from '#lib/types';

export async function POST({ request }) {
	let body: {
		problemId?: string;
		questionId?: string;
		optionId?: string;
		value?: ResponseValue;
		level?: number;
	};
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (!body.problemId || typeof body.problemId !== 'string') {
		error(400, 'Missing problemId');
	}
	if (!body.questionId || typeof body.questionId !== 'string') {
		error(400, 'Missing questionId');
	}
	if (!body.optionId && body.value === undefined) {
		error(400, 'Missing an answer');
	}

	if (!Number.isInteger(body.level) || Number(body.level) < 1) {
		error(400, 'Missing level');
	}

	const result = await checkPracticeAnswer(
		body.problemId,
		body.questionId,
		{ optionId: body.optionId, value: body.value },
		Number(body.level)
	);
	if (!result) error(404, 'Practice question not found');

	return json(result);
}
