import { error, json } from '@sveltejs/kit';
import { startPracticeRun } from '#lib/server/practice-run-store';

export async function POST({ params, request }) {
	let body: { includeWarmups?: unknown; durationMinutes?: unknown } = {};
	try {
		body = await request.json();
	} catch {
		// A missing body starts the default final-only run.
	}

	const duration = Math.trunc(Number(body.durationMinutes ?? 60));
	if (!Number.isInteger(duration) || duration < 5 || duration > 180) {
		error(400, 'Choose a duration between 5 and 180 minutes.');
	}

	const runId = await startPracticeRun(params.id, body.includeWarmups === true, duration);
	if (!runId) error(404, 'That practice set was not found or has no questions.');
	return json({ runId });
}
