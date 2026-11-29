import { error } from '@sveltejs/kit';
import { nextNbhmExam } from '#lib/exam-cycle';
import { getPaperPlanSummary } from '#lib/server/paper-plan-store';
import {
	getActivePaperSession,
	getPaperAttempts,
	getPaperIndex
} from '#lib/server/paper-store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const paper = await getPaperIndex(params.paperId);
	if (!paper) error(404, 'That paper is not in the archive.');

	const [attempts, active, plan] = await Promise.all([
		getPaperAttempts(paper.id),
		getActivePaperSession(paper.id),
		getPaperPlanSummary(paper.id)
	]);

	return { paper, attempts, active, plan, examTarget: nextNbhmExam() };
};
