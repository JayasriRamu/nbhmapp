import { error, json } from '@sveltejs/kit';
import { startPaperSession } from '#lib/server/paper-store';

export async function POST({ params }) {
	const sessionId = await startPaperSession(params.paperId);
	if (!sessionId) error(404, 'That paper is not in the archive.');
	return json({ sessionId });
}
