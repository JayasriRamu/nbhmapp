import { error, json } from '@sveltejs/kit';
import { submitPracticeRun } from '#lib/server/practice-run-store';
import type { PaperAnswerMap } from '#lib/types';

export async function POST({ params, request }) {
	let body: { answers?: PaperAnswerMap } = {};
	try {
		body = await request.json();
	} catch {
		// A submit without a body uses the answers already saved on the server.
	}

	const result = await submitPracticeRun(params.runId, body.answers);
	if (!result) error(404, 'That timed run was not found.');
	return json(result);
}
