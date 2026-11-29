import { error, redirect } from '@sveltejs/kit';
import { getProblemWithProgress, getVerifiedPractice } from '#lib/server/store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const problem = await getProblemWithProgress(params.id);
	if (!problem) error(404, 'That problem is not on the map.');

	const door = problem.progress.find((entry) => entry.level === 0);
	if (door?.status !== 'cleared') {
		redirect(303, `/problem/${params.id}`);
	}

	const finale = problem.progress.find((entry) => entry.level === 4);
	if (finale?.status !== 'cleared') {
		redirect(303, `/problem/${params.id}/branches`);
	}

	const practice = await getVerifiedPractice(params.id);
	if (!practice) error(404, 'This problem does not have an angle path.');

	return {
		problem: {
			id: problem.id,
			title: problem.card.title,
			topic: problem.meta.topic,
			badge: problem.meta.is_real_past_paper ? 'archive' : 'rehearsal'
		},
		practice
	};
};
