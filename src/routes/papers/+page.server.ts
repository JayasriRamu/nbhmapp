import { nextNbhmExam } from '#lib/exam-cycle';
import { buildTopicCatalog } from '#lib/practice-pool';
import { getPastPapers } from '#lib/server/paper-store';
import { getPracticePool } from '#lib/server/practice-pool';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [papers, pool] = await Promise.all([getPastPapers(), getPracticePool()]);
	return {
		papers,
		topicCatalog: buildTopicCatalog(pool),
		examTarget: nextNbhmExam()
	};
};
