import { error } from '@sveltejs/kit';
import { getActivePracticeRun } from '#lib/server/practice-run-store';
import { getCustomPracticeSet, getPracticeSetQuestions } from '#lib/server/practice-set-store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const set = await getCustomPracticeSet(params.id);
	if (!set) error(404, 'That practice set was not found.');
	return {
		set,
		questions: await getPracticeSetQuestions(set),
		activeRun: await getActivePracticeRun(set.id)
	};
};
