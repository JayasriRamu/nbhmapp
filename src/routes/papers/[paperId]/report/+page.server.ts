import { error } from '@sveltejs/kit';
import { getPaperAttempts, getPaperIndex } from '#lib/server/paper-store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const paper = await getPaperIndex(params.paperId);
	if (!paper) error(404, 'That paper is not in the archive.');

	const attempts = await getPaperAttempts(paper.id);
	return { paper, attempts };
};
