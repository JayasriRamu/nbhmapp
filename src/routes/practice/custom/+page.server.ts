import { buildTopicCatalog } from '#lib/practice-pool';
import { getPracticePool } from '#lib/server/practice-pool';
import { listCustomPracticeSets } from '#lib/server/practice-set-store';
import type { PageServerLoad } from './$types';

function parseList(value: string | null): string[] {
	return value
		? [...new Set(value.split(',').map((entry) => entry.trim()).filter(Boolean))]
		: [];
}

export const load: PageServerLoad = async ({ url }) => {
	const pool = await getPracticePool();
	const years = [...new Set(pool.map((question) => question.year))].sort((a, b) => b - a);
	const requestedYears = parseList(url.searchParams.get('years'))
		.map(Number)
		.filter((year) => years.includes(year));
	const requestedTopics = parseList(url.searchParams.get('topics')).filter((topic) =>
		pool.some((question) => question.topic === topic)
	);
	const requestedSubjects = parseList(url.searchParams.get('subjects')).filter((subject) =>
		pool.some((question) => question.subject === subject)
	);
	const subjectTopics = requestedSubjects.flatMap((subject) =>
		pool.filter((question) => question.subject === subject).map((question) => question.topic)
	);
	const initialTopics = [...new Set([...requestedTopics, ...subjectTopics])];

	return {
		pool,
		catalog: buildTopicCatalog(pool),
		sets: await listCustomPracticeSets(),
		years,
		initial: {
			years: requestedYears.length > 0 ? requestedYears : years,
			topics: initialTopics,
			subjects: requestedSubjects
		}
	};
};
