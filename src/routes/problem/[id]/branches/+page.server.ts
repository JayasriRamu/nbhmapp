import { error, redirect } from '@sveltejs/kit';
import { getNextScene, getPublicProblem, getVerifiedPractice } from '#lib/server/store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const problem = await getPublicProblem(params.id);
	if (!problem) error(404, 'That problem is not on the map.');

	const door = problem.progress.find((entry) => entry.level === 0);
	if (!door || door.status !== 'cleared') redirect(303, `/problem/${params.id}`);

	const finale = problem.progress.find((entry) => entry.level === 4);

	const finaleCleared = finale?.status === 'cleared';

	return {
		problem,
		// Keep the next-problem suggestion and verified practice behind the
		// reveal. They are only needed once this Masterstroke has cleared.
		nextScene: finaleCleared ? await getNextScene(params.id) : null,
		practice: finaleCleared ? await getVerifiedPractice(params.id) : null
	};
};
