import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTENT_DIR } from './content';

type Entry = { id: string; file: string };
type ProblemFile = {
	id: string;
	angles?: Array<{ id: string }>;
	next_stage?: { angle_id: string };
};

const index = JSON.parse(readFileSync(join(CONTENT_DIR, 'index.json'), 'utf8')) as {
	problems: Entry[];
};

let added = 0;
for (const entry of index.problems) {
	const path = join(CONTENT_DIR, entry.file);
	const problem = JSON.parse(readFileSync(path, 'utf8')) as ProblemFile;
	if (problem.next_stage) continue;

	const firstAngle = problem.angles?.[0];
	if (!firstAngle) {
		throw new Error(`${entry.file}: cannot choose a next stage without an angle`);
	}
	problem.next_stage = { angle_id: firstAngle.id };
	writeFileSync(path, `${JSON.stringify(problem, null, '\t')}\n`);
	added += 1;
}

console.log(
	added === 0
		? 'Every problem already has a concept next stage.'
		: `Added a concept next stage to ${added} problem${added === 1 ? '' : 's'}.`
);
