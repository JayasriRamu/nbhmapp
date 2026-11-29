import { error, json } from '@sveltejs/kit';
import { getPlan, recordSession } from '#lib/server/store';
import type { Mood } from '#lib/types';

const MOODS: Mood[] = ['high', 'moderate', 'chill'];

export async function POST({ request }) {
	let body: { mood?: string };
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	const mood = body.mood as Mood | undefined;
	if (!mood || !MOODS.includes(mood)) {
		error(400, 'mood must be high, moderate, or chill');
	}

	await recordSession(mood);
	return json(await getPlan(mood));
}
