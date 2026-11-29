import { loadContent } from './content';

const { problems, prerequisites, errors } = loadContent();

if (errors.length > 0) {
	console.error(`Content has ${errors.length} issue${errors.length === 1 ? '' : 's'}:`);
	for (const error of errors) console.error(`  - ${error}`);
	process.exit(1);
}

console.log(
	`Content is valid: ${problems.length} problems, ${problems.reduce(
		(total, problem) => total + problem.levels.length,
		0
	)} levels, ${prerequisites.length} optional prerequisite clinics.`
);
