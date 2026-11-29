import { paperSectionForNumber, PAPER_DEFINITIONS } from '#lib/papers';
import type { PracticePoolQuestion } from '#lib/practice-pool';
import type { Problem } from '#lib/types';
import { getDb } from './db';
import { getSummaries } from './store';

async function getAttemptedProblemIds(): Promise<Set<string>> {
	const db = getDb();
	const result = await db.execute(`
		SELECT DISTINCT l.problem_id
		FROM attempts a
		JOIN ladder_levels l ON l.id = a.level_id
		WHERE l.level >= 1
	`);
	return new Set(result.rows.map((row) => String(row.problem_id)));
}

export async function getPracticePool(): Promise<PracticePoolQuestion[]> {
	const db = getDb();
	const [rows, summaries, attemptedIds] = await Promise.all([
		db.execute(`
			SELECT id, exam, year, number, topic, difficulty, payload_json
			FROM problems
			WHERE is_real_past_paper = 1 AND year IS NOT NULL AND number IS NOT NULL
			ORDER BY year DESC, number
		`),
		getSummaries(),
		getAttemptedProblemIds()
	]);

	const summaryById = new Map(summaries.map((summary) => [summary.id, summary]));
	const pool: PracticePoolQuestion[] = [];

	for (const row of rows.rows) {
		const problemId = String(row.id);
		const exam = String(row.exam);
		const year = Number(row.year);
		const number = Number(row.number);
		if (!Number.isInteger(year) || !Number.isInteger(number)) continue;

		let part = '';
		let section = '';
		try {
			const problem = JSON.parse(String(row.payload_json)) as Problem;
			part = problem.meta.part ?? '';
			section = problem.meta.section ?? '';
		} catch {
			// Fall back to the paper definition below.
		}
		if (!part || !section) {
			const paper = PAPER_DEFINITIONS.find(
				(definition) => definition.exam === exam && definition.year === year
			);
			const definition = paper ? paperSectionForNumber(paper, number) : undefined;
			part = definition?.part ?? part;
			section = definition?.section ?? section;
		}

		const summary = summaryById.get(problemId);
		const topic = String(row.topic);
		pool.push({
			problemId,
			title: summary?.title ?? String(row.title ?? ''),
			topic,
			subject: topic.split('/')[0] ?? topic,
			subtopic: topic.split('/')[1] ?? topic,
			exam,
			year,
			number,
			part,
			section,
			difficulty: String(row.difficulty ?? summary?.difficulty ?? 'stretch'),
			cleared: Boolean(
				summary && summary.level_count > 0 && summary.cleared_count >= summary.level_count
			),
			attempted: attemptedIds.has(problemId),
			levelCount: summary?.level_count ?? 0,
			clearedCount: summary?.cleared_count ?? 0
		});
	}

	return pool;
}
