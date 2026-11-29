import { error, json } from '@sveltejs/kit';
import { getPaperSession, submitPaperSession } from '#lib/server/paper-store';
import type { PaperAnswerMap } from '#lib/types';

export async function POST({ params, request }) {
	let body: { answers?: PaperAnswerMap } = {};
	try {
		body = await request.json();
	} catch {
		// A submit without a body uses the answers already saved on the server.
	}

	const session = await getPaperSession(params.sessionId);
	if (!session || session.paperId !== params.paperId) {
		error(404, 'That test session was not found.');
	}

	const result = await submitPaperSession(params.sessionId, body.answers);
	if (!result) error(404, 'That paper session was not found.');
	return json(result);
}
