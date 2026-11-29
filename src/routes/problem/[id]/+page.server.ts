import { error, redirect } from '@sveltejs/kit';
import { initialLevel, initialPracticeLevel, withPracticeEntry } from '#lib/level-state';
import { getPaperDefinition, type PaperPracticeNavigation } from '#lib/papers';
import type { PracticeSetNavigation } from '#lib/practice-pool';
import { getPaperIndex } from '#lib/server/paper-store';
import { getPracticeSetNavigation } from '#lib/server/practice-set-store';
import { getProblemReveal, getPublicProblem } from '#lib/server/store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url }) => {
	const problem = await getPublicProblem(params.id);
	if (!problem) error(404, 'That problem is not on the map.');

	const requested = url.searchParams.get('level');
	const practiceEntry = url.searchParams.get('entry') === 'practice';
	const paperId = url.searchParams.get('paper');
	const setId = url.searchParams.get('set');
	const paperDefinition =
		practiceEntry && paperId ? getPaperDefinition(paperId) : undefined;
	let practicePaper: PaperPracticeNavigation | null = null;
	let practiceSet: PracticeSetNavigation | null = null;

	if (practiceEntry && setId) {
		practiceSet = await getPracticeSetNavigation(setId, problem.id);
	}

	if (paperDefinition && !practiceSet) {
		const paper = await getPaperIndex(paperDefinition.id);
		const questions = (paper?.questions ?? []).map((question) => ({
			number: question.number,
			problemId: question.problemId,
			title: question.title,
			topic: question.topic,
			cleared: question.cleared,
			attempted: question.attempted
		}));
		const index = questions.findIndex((question) => question.problemId === problem.id);
		practicePaper = {
			id: paperDefinition.id,
			shortTitle: paperDefinition.shortTitle,
			currentNumber: index >= 0 ? questions[index].number : null,
			total: questions.length,
			questions,
			previous: index > 0 ? questions[index - 1] : null,
			next: index >= 0 && index < questions.length - 1 ? questions[index + 1] : null
		};
	}

	const door = problem.progress.find((entry) => entry.level === 0);
	if (!practiceEntry && requested === null && door?.status === 'cleared') {
		redirect(303, `/problem/${params.id}/branches`);
	}

	const reveal = await getProblemReveal(params.id);
	const progress = practiceEntry ? withPracticeEntry(problem.progress) : problem.progress;

	return {
		problem: { ...problem, progress },
		reveal,
		practiceEntry,
		practicePaper,
		practiceSet,
		initialLevel: practiceEntry
			? initialPracticeLevel(progress, requested)
			: initialLevel(problem.progress, requested)
	};
};
