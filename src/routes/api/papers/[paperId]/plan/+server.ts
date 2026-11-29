import { error, json } from '@sveltejs/kit';
import {
	deletePaperPlan,
	normalizePaperPlanInput,
	savePaperPlan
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

	const record = await savePaperPlan(params.paperId, input);
	if (!record) error(404, 'That paper is not in the archive.');

	return json(record);
}

export async function DELETE({ params }) {
	const deleted = await deletePaperPlan(params.paperId);
	if (!deleted) error(404, 'There is no saved plan for this paper.');
	return json({ deleted: true });
}
