import { error, redirect } from '@sveltejs/kit';
import { getPaperDefinition } from '#lib/papers';
import { getPaperSession } from '#lib/server/paper-store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const paper = getPaperDefinition(params.paperId);
	if (!paper) error(404, 'That paper is not in the archive.');

	const session = await getPaperSession(params.sessionId);
	if (!session || session.paperId !== paper.id) error(404, 'That test session was not found.');
	if (session.status === 'submitted') {
		redirect(303, `/papers/${paper.id}/result/${session.id}`);
	}

	return { paper, session };
};
