import { error, json } from '@sveltejs/kit';
import { resetProgress } from '#lib/server/store';

export async function POST({ request }) {
	let body: { confirm?: boolean };
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (body.confirm !== true) {
		error(400, 'Missing reset confirmation');
	}

	await resetProgress();
	return json({ ok: true });
}
