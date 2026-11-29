import { json } from '@sveltejs/kit';
import { getPortfolio, getSummaries } from '#lib/server/store';

export async function GET() {
	const [summaries, portfolio] = await Promise.all([getSummaries(), getPortfolio()]);
	const levels = summaries.reduce((total, item) => total + item.level_count, 0);
	const cleared = summaries.reduce((total, item) => total + item.cleared_count, 0);
	const masterstrokes = summaries.reduce((total, item) => total + item.masterstrokes, 0);

	return json({
		summaries,
		portfolio,
		totals: { levels, cleared, masterstrokes }
	});
}
