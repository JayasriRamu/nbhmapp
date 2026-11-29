import { error, json } from '@sveltejs/kit';
import { discardPracticeRun, savePracticeRunAnswers } from '#lib/server/practice-run-store';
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

	const saved = await savePracticeRunAnswers(params.runId, body.answers);
	if (!saved) error(409, 'This timed run is no longer open for saving.');
	return json({ saved: true });
}

export async function DELETE({ params }) {
	const discarded = await discardPracticeRun(params.runId);
	if (!discarded) error(404, 'That active timed run was not found.');
	return json({ discarded: true });
}
