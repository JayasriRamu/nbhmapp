import { error, redirect } from '@sveltejs/kit';
import { getPracticeRun, getPracticeRunResult } from '#lib/server/practice-run-store';
import { getCustomPracticeSet } from '#lib/server/practice-set-store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const result = await getPracticeRunResult(params.runId);
	if (!result) {
		const run = await getPracticeRun(params.runId);
		if (run?.status === 'active') redirect(303, `/practice/runs/${run.id}`);
		error(404, 'That timed-run result was not found.');
	}
	return {
		result,
		setExists: Boolean(await getCustomPracticeSet(result.setId))
	};
};
