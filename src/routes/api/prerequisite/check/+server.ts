import { error, json } from '@sveltejs/kit';
import { checkPrerequisiteProbe } from '#lib/server/store';
import type { ResponseValue } from '#lib/types';

export async function POST({ request }) {
	let body: {
		problemId?: string;
		level?: number;
		probeId?: string;
		optionId?: string;
		value?: ResponseValue;
	};
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (!body.problemId || typeof body.problemId !== 'string') {
		error(400, 'Missing problemId');
	}
	if (!Number.isInteger(body.level) || Number(body.level) < 1) {
		error(400, 'Missing level');
	}
	if (!body.probeId || typeof body.probeId !== 'string') {
		error(400, 'Missing probeId');
	}
	if (!body.optionId && body.value === undefined) {
		error(400, 'Missing an answer');
	}

	const result = await checkPrerequisiteProbe(
		body.problemId,
		Number(body.level),
		body.probeId,
		{ optionId: body.optionId, value: body.value }
	);
	if (!result) error(404, 'Prerequisite probe not found');

	return json(result);
}
