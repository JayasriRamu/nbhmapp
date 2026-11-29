import { error, json } from '@sveltejs/kit';
import {
	buildPracticeMix,
	isPracticeMixMode,
	normalizePracticeFilters
} from '#lib/practice-pool';
import { getPracticePool } from '#lib/server/practice-pool';
import { saveCustomPracticeSet } from '#lib/server/practice-set-store';

export async function POST({ request }) {
	let body: {
		title?: unknown;
		filters?: unknown;
		mixMode?: unknown;
		size?: unknown;
	};
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	const filters = normalizePracticeFilters(body.filters);
	if (!filters) error(400, 'Choose valid years, parts, and topics.');
	if (!isPracticeMixMode(body.mixMode)) error(400, 'Choose a valid mix mode.');
	const size = Math.trunc(Number(body.size));
	if (!Number.isInteger(size) || size < 0 || size > 200) {
		error(400, 'Choose a set size between 0 and 200.');
	}

	const pool = await getPracticePool();
	const questions = buildPracticeMix(pool, filters, body.mixMode, size);
	if (questions.length === 0) {
		error(400, 'No questions match those choices. Widen the years or topics.');
	}

	const record = await saveCustomPracticeSet({
		title: typeof body.title === 'string' ? body.title : '',
		questionIds: questions.map((question) => question.problemId),
		filters,
		mixMode: body.mixMode
	});
	return json({ id: record.id });
}
