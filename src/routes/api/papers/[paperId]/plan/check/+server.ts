import { error, json } from '@sveltejs/kit';
import {
	getPaperPlanCheckTopics,
	gradePaperPlanCheck
} from '#lib/server/paper-plan-store';
import type { ResponseValue } from '#lib/types';

export async function GET({ params, url }) {
	const topics = (url.searchParams.get('topics') ?? '')
		.split(',')
		.map((topic) => topic.trim())
		.filter(Boolean);
	if (topics.length === 0) {
		return json({ topics: [] });
	}

	const result = await getPaperPlanCheckTopics(params.paperId, topics);
	if (!result) error(400, 'Choose one to four subjects from this paper.');

	return json({ topics: result });
}

export async function POST({ params, request }) {
	let body: {
		problemId?: string;
		level?: number;
		optionId?: string;
		value?: ResponseValue;
	};
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (!body.problemId || typeof body.problemId !== 'string') {
		error(400, 'Missing problemId');
	}
	if (!Number.isInteger(body.level) || Number(body.level) < 1 || Number(body.level) > 3) {
		error(400, 'Missing level');
	}
	if (!body.optionId && body.value === undefined) {
		error(400, 'Missing an answer');
	}

	const result = await gradePaperPlanCheck(
		params.paperId,
		body.problemId,
		Number(body.level),
		{ optionId: body.optionId, value: body.value }
	);
	if (!result) error(404, 'That pulse-check question was not found.');

	return json(result);
}
