import { nextNbhmExam } from '#lib/exam-cycle';
import { getPaperDefinition, PAPER_DEFINITIONS } from '#lib/papers';
import { getLatestPaperPlanSummary } from '#lib/server/paper-plan-store';
import { getPortfolio, getSummaries } from '#lib/server/store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [summaries, portfolio, paperPlan] = await Promise.all([
		getSummaries(),
		getPortfolio(),
		getLatestPaperPlanSummary()
	]);
	const paper =
		(paperPlan ? getPaperDefinition(paperPlan.plan.paperId) : null) ?? PAPER_DEFINITIONS[0];
	return {
		summaries,
		portfolioCount: portfolio.length,
		paperPlan,
		examTarget: nextNbhmExam(),
		paper: paper
			? {
					id: paper.id,
					shortTitle: paper.shortTitle,
					exam: paper.exam,
					year: paper.year
				}
			: null
	};
};
