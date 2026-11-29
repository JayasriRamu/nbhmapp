import { error, redirect } from '@sveltejs/kit';
import { getPracticeRun } from '#lib/server/practice-run-store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const run = await getPracticeRun(params.runId);
	if (!run) error(404, 'That timed run was not found.');
	if (run.status === 'submitted') {
		redirect(303, `/practice/runs/${run.id}/result`);
	}
	return { run };
};
