import { error } from '@sveltejs/kit';
import { nextNbhmExam } from '#lib/exam-cycle';
import {
	buildPaperPlanSubjects,
	isPaperPlanPace,
	MAX_PLAN_DAYS,
	type PaperPlanPace
} from '#lib/paper-plan';
import { getPaperIndex } from '#lib/server/paper-store';
import { getPaperPlanSummary } from '#lib/server/paper-plan-store';
import type { PageServerLoad } from './$types';

function clampDays(value: string | null): number | null {
	if (!value) return null;
	const days = Math.trunc(Number(value));
	if (!Number.isInteger(days) || days < 1 || days > MAX_PLAN_DAYS) return null;
	return days;
}

export const load: PageServerLoad = async ({ params, url }) => {
	const paper = await getPaperIndex(params.paperId);
	if (!paper) error(404, 'That paper is not in the archive.');

	const plan = await getPaperPlanSummary(paper.id);
	const subjects = buildPaperPlanSubjects(paper.questions);
	const requestedPace = url.searchParams.get('pace') ?? '';
	const prefill = {
		days: clampDays(url.searchParams.get('days')) ?? 14,
		pace: (isPaperPlanPace(requestedPace) ? requestedPace : 'steady') as PaperPlanPace
	};

	return {
		paper: {
			id: paper.id,
			shortTitle: paper.shortTitle,
			exam: paper.exam,
			year: paper.year,
			totalQuestions: paper.totalQuestions
		},
		subjects,
		plan,
		prefill,
		examTarget: nextNbhmExam()
	};
};
