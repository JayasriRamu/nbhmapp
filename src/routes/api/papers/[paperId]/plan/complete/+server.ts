import { error, json } from '@sveltejs/kit';
import { markPaperPlanSession } from '#lib/server/paper-plan-store';

export async function POST({ params, request }) {
	let body: { sessionIndex?: number; completed?: boolean };
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (!Number.isInteger(body.sessionIndex) || Number(body.sessionIndex) < 1) {
		error(400, 'Missing sessionIndex');
	}
	if (typeof body.completed !== 'boolean') {
		error(400, 'Missing completed');
	}

	const record = await markPaperPlanSession(
		params.paperId,
		Number(body.sessionIndex),
		body.completed
	);
	if (!record) error(404, 'That plan session was not found.');

	return json(record);
}
