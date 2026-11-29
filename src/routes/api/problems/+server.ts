import { json } from '@sveltejs/kit';
import { getSummaries } from '#lib/server/store';

export async function GET() {
	return json({ problems: await getSummaries() });
}
