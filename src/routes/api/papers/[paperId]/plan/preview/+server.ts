import { error, json } from '@sveltejs/kit';
import {
	normalizePaperPlanInput,
	previewPaperPlan
} from '#lib/server/paper-plan-store';
import type { PaperPlanInput } from '#lib/paper-plan';

export async function POST({ params, request }) {
	let body: Partial<PaperPlanInput>;
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	const input = normalizePaperPlanInput(body);
	if (!input) error(400, 'Choose 1–60 days and a light, steady, or deep pace.');

	const plan = await previewPaperPlan(params.paperId, input);
	if (!plan) error(404, 'That paper is not in the archive.');

	return json({ plan });
}
