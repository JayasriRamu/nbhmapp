import { error, json } from '@sveltejs/kit';
import { recordAngleRating } from '#lib/server/store';

export async function POST({ request }) {
	let body: { problemId?: string; angleId?: string; rating?: number | null };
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
	if (body.rating !== null && typeof body.rating !== 'number') {
		error(400, 'rating must be 1, 2, 3, or null');
	}

	const ok = await recordAngleRating(body.problemId, body.angleId, body.rating ?? null);
	if (!ok) error(404, 'That angle is not available.');

	return json({ ok: true });
}
