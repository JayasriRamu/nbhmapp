import { error, json } from '@sveltejs/kit';
import { getPracticeSet } from '#lib/server/store';

export async function POST({ request }) {
	let body: {
		problemId?: string;
		level?: number;
		excludeIds?: string[];
		angleId?: string;
		excludeAngleIds?: string[];
	};
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (!body.problemId || typeof body.problemId !== 'string') {
		error(400, 'Missing problemId');
	}
	if (!Number.isInteger(body.level) || Number(body.level) < 1) {
		error(400, 'Missing level');
	}

	const excludeIds = Array.isArray(body.excludeIds)
		? body.excludeIds.filter((id): id is string => typeof id === 'string')
		: [];
	const excludeAngleIds = Array.isArray(body.excludeAngleIds)
		? body.excludeAngleIds.filter((id): id is string => typeof id === 'string')
		: [];
	const practice = await getPracticeSet(body.problemId, Number(body.level), excludeIds, {
		angleId: typeof body.angleId === 'string' ? body.angleId : undefined,
		excludeAngleIds
	});
	if (!practice) error(404, 'No angle is available for this problem.');

	return json(practice);
}
