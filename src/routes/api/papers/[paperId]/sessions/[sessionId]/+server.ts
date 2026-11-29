import { error, json } from '@sveltejs/kit';
import { getPaperSession, savePaperAnswers } from '#lib/server/paper-store';
import type { PaperAnswerMap } from '#lib/types';

export async function PUT({ params, request }) {
	let body: { answers?: PaperAnswerMap };
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (!body.answers || typeof body.answers !== 'object') {
		error(400, 'Missing answers');
	}

	const session = await getPaperSession(params.sessionId);
	if (!session || session.paperId !== params.paperId) {
		error(404, 'That test session was not found.');
	}

	const saved = await savePaperAnswers(params.sessionId, body.answers);
	if (!saved) error(409, 'This paper session is no longer open for saving.');
	return json({ saved: true });
}
