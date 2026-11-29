import { error, redirect } from '@sveltejs/kit';
import { getPaperDefinition } from '#lib/papers';
import { getPaperResult, getPaperSession } from '#lib/server/paper-store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const paper = getPaperDefinition(params.paperId);
	if (!paper) error(404, 'That paper is not in the archive.');

	const result = await getPaperResult(params.sessionId);
	if (!result || result.paperId !== paper.id) {
		const session = await getPaperSession(params.sessionId);
		if (session?.status === 'active') {
			redirect(303, `/papers/${paper.id}/test/${session.id}`);
		}
		error(404, 'That test result was not found.');
	}

	return { paper, result };
};
