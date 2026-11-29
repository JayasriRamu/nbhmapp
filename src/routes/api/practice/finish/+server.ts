import { error, json } from '@sveltejs/kit';
import { checkAngleFinish } from '#lib/server/store';
import type { ResponseValue } from '#lib/types';

export async function POST({ request }) {
	let body: {
		problemId?: string;
		angleId?: string;
		optionId?: string;
		value?: ResponseValue;
		hintsUsed?: number;
		independentCorrect?: number;
		guidedCorrect?: number;
	};
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (!body.problemId || typeof body.problemId !== 'string') {
		error(400, 'Missing problemId');
	}
	if (!body.angleId || typeof body.angleId !== 'string') {
		error(400, 'Missing angleId');
	}
	if (!body.optionId && body.value === undefined) {
		error(400, 'Missing an answer');
	}

	const result = await checkAngleFinish(
		body.problemId,
		body.angleId,
		{ optionId: body.optionId, value: body.value },
		{
			hintsUsed: body.hintsUsed,
			independentCorrect: body.independentCorrect,
			guidedCorrect: body.guidedCorrect
		}
	);
	if (!result) error(404, 'That finishing move is not available.');

	return json(result);
}
