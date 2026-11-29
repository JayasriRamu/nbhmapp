import { createHash } from 'node:crypto';
import { getDb } from '../src/lib/server/db';
import { loadContent } from './content';

const { problems, errors } = loadContent();

if (errors.length > 0) {
	console.error('Refusing to seed invalid content:');
	for (const error of errors) console.error(`  - ${error}`);
	process.exit(1);
}

const db = getDb();

// content/index.json is the source of truth. Remove problems that were retired
// from the map so a seed never leaves an old placeholder behind.
const keepIds = problems.map((problem) => problem.id);
if (keepIds.length > 0) {
	const placeholders = keepIds.map(() => '?').join(', ');
	await db.execute({
		sql: `
			DELETE FROM attempts
			WHERE level_id IN (
				SELECT id FROM ladder_levels WHERE problem_id NOT IN (${placeholders})
			)
		`,
		args: keepIds
	});
	await db.execute({
		sql: `DELETE FROM problems WHERE id NOT IN (${placeholders})`,
		args: keepIds
	});
}

const statements: Array<{ sql: string; args: Array<string | number | null> }> = [];

for (const problem of problems) {
	const payload = JSON.stringify(problem);
	const hash = createHash('sha256').update(payload).digest('hex');

	statements.push({
		sql: `
			INSERT INTO problems (
				id, schema_version, exam, year, number, topic, source_type,
				is_real_past_paper, source_attribution, difficulty, title, blurb_md,
				payload_json, content_hash
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			ON CONFLICT(id) DO UPDATE SET
				schema_version = excluded.schema_version,
				exam = excluded.exam,
				year = excluded.year,
				number = excluded.number,
				topic = excluded.topic,
				source_type = excluded.source_type,
				is_real_past_paper = excluded.is_real_past_paper,
				source_attribution = excluded.source_attribution,
				difficulty = excluded.difficulty,
				title = excluded.title,
				blurb_md = excluded.blurb_md,
				payload_json = excluded.payload_json,
				content_hash = excluded.content_hash
		`,
		args: [
			problem.id,
			problem.schema_version,
			String(problem.meta.exam),
			problem.meta.year as number | null,
			problem.meta.number as number | null,
			String(problem.meta.topic),
			String(problem.meta.source_type),
			problem.meta.is_real_past_paper ? 1 : 0,
			String(problem.meta.source_attribution),
			String(problem.meta.difficulty),
			problem.card.title,
			problem.card.blurb_md,
			payload,
			hash
		]
	});

	for (const level of problem.levels) {
		const levelId = `${problem.id}:${level.level}`;
		statements.push({
			sql: `
				INSERT INTO ladder_levels (id, problem_id, level, kind, label, payload_json)
				VALUES (?, ?, ?, ?, ?, ?)
				ON CONFLICT(id) DO UPDATE SET
					kind = excluded.kind,
					label = excluded.label,
					payload_json = excluded.payload_json
			`,
			args: [levelId, problem.id, level.level, level.kind, level.label, JSON.stringify(level)]
		});

		statements.push({
			sql: `
				INSERT OR IGNORE INTO progress (level_id, status)
				VALUES (?, ?)
			`,
			args: [levelId, level.level === 0 ? 'available' : 'locked']
		});
	}
}

await db.batch(statements, 'write');

// Repair progress written by the older linear ladder: a cleared Door now opens
// the three independent warmup branches, and three cleared warmups open the finale.
await db.execute(`
	UPDATE progress
	SET status = 'available'
	WHERE status = 'locked'
	  AND level_id IN (
		SELECT warm.id
		FROM ladder_levels warm
		JOIN ladder_levels door ON door.problem_id = warm.problem_id AND door.level = 0
		JOIN progress door_progress ON door_progress.level_id = door.id AND door_progress.status = 'cleared'
		WHERE warm.level BETWEEN 1 AND 3
	  )
`);

await db.execute(`
	UPDATE progress
	SET status = 'available'
	WHERE status = 'locked'
	  AND level_id IN (
		SELECT finale.id
		FROM ladder_levels finale
		WHERE finale.level = 4
		  AND EXISTS (
			SELECT 1
			FROM ladder_levels door
			JOIN progress door_progress ON door_progress.level_id = door.id AND door_progress.status = 'cleared'
			WHERE door.problem_id = finale.problem_id AND door.level = 0
		  )
		  AND NOT EXISTS (
			SELECT 1
			FROM ladder_levels warm
			LEFT JOIN progress warm_progress ON warm_progress.level_id = warm.id
			WHERE warm.problem_id = finale.problem_id
			  AND warm.level BETWEEN 1 AND 3
			  AND COALESCE(warm_progress.status, 'locked') <> 'cleared'
		  )
	  )
`);

const problemsCount = await db.execute('SELECT COUNT(*) AS n FROM problems');
const levelsCount = await db.execute('SELECT COUNT(*) AS n FROM ladder_levels');

console.log(
	`Seeded ${Number(problemsCount.rows[0].n)} problems and ${Number(levelsCount.rows[0].n)} levels.`
);
