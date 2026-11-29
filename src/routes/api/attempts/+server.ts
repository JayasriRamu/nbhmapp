import { error, json } from '@sveltejs/kit';
import { recordAttempt } from '#lib/server/store';
import type { AttemptResponse } from '#lib/types';

export async function POST({ request }) {
	let body: { levelId?: string; response?: AttemptResponse; entry?: string };
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (!body.levelId || typeof body.levelId !== 'string') {
		error(400, 'Missing levelId');
	}

	const result = await recordAttempt(body.levelId, body.response ?? {}, {
		entry: body.entry === 'practice' ? 'practice' : undefined
	});
	if (!result) error(404, 'Level not found');

	return json(result);
}
