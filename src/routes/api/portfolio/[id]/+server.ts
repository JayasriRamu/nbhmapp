import { error, json } from '@sveltejs/kit';
import { saveReflection } from '#lib/server/store';

export async function POST({ params, request }) {
	if (!params.id) error(400, 'Missing problem id');

	let body: { reflection?: string };
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (typeof body.reflection !== 'string') {
		error(400, 'reflection must be a string');
	}
	if (body.reflection.length > 4000) {
		error(400, 'reflection must be under 4000 characters');
	}

	await saveReflection(params.id, body.reflection.trim());
	return json({ ok: true });
}
