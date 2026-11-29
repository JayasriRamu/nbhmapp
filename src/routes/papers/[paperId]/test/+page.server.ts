import { error } from '@sveltejs/kit';
import { getActivePaperSession, getPaperIndex } from '#lib/server/paper-store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const fullPaper = await getPaperIndex(params.paperId);
	if (!fullPaper) error(404, 'That paper is not in the archive.');
	const { questions: _questions, ...paper } = fullPaper;
	const active = await getActivePaperSession(paper.id);
	return { paper, active };
};
