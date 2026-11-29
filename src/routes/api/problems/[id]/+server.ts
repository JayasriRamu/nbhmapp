import { error, json } from '@sveltejs/kit';
import { getPublicProblem } from '#lib/server/store';

export async function GET({ params }) {
	if (!params.id) error(400, 'Missing problem id');
	const problem = await getPublicProblem(params.id);
	if (!problem) error(404, 'Problem not found');
	return json({ problem });
}
