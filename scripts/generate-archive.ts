import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { analysisQuestions } from './archive/questions-analysis';
import { linearQuestions } from './archive/questions-linear';
import { algebraQuestions } from './archive/questions-algebra';
import { analysisGeometryQuestions } from './archive/questions-analysis-geometry';
import { combinatoricsQuestions } from './archive/questions-combinatorics';
import { questions2023 } from './archive/questions-2023';
import { questions2024 } from './archive/questions-2024';
import { questions2026 } from './archive/questions-2026';
import { topicKits } from './archive/kits';
import { archiveHints } from './archive/hints';
import type { ArchiveQuestion, KitId, TopicKit } from './archive/types';

const ROOT = resolve(import.meta.dirname, '..');
const CONTENT = join(ROOT, 'content');
const PROBLEMS = join(CONTENT, 'problems');
const INDEX = join(CONTENT, 'index.json');

const allQuestions: ArchiveQuestion[] = [
	...analysisQuestions,
	...linearQuestions,
	...algebraQuestions,
	...analysisGeometryQuestions,
	...combinatoricsQuestions,
	...questions2023,
	...questions2024,
	...questions2026
];

const DEFAULT_YEAR = 2025;

const paperSources: Record<
	number,
	{ date: string; paperFile: string; keyFile: string }
> = {
	2023: { date: '29 April 2023', paperFile: 'comb23.pdf', keyFile: 'comb23key.pdf' },
	2024: { date: '20 January 2024', paperFile: 'comb24.pdf', keyFile: 'comb24key.pdf' },
	2025: { date: '25 January 2025', paperFile: 'comb25.pdf', keyFile: 'comb25key.pdf' },
	2026: { date: '24 January 2026', paperFile: 'comb26.pdf', keyFile: 'comb26key.pdf' }
};

function questionYear(question: ArchiveQuestion): number {
	return question.year ?? DEFAULT_YEAR;
}

function sourceFor(question: ArchiveQuestion): string {
	const year = questionYear(question);
	const source = paperSources[year];
	if (!source) throw new Error(`${question.id}: missing paper source for ${year}`);
	return `Combined Master's & Doctoral Scholarship Written Test, ${source.date}, ${question.part}, ${question.section}. Official paper: [${source.paperFile}](https://www.imsc.res.in/~nbhm/qp/${source.paperFile}) · Official key: [${source.keyFile}](https://www.imsc.res.in/~nbhm/qp/${source.keyFile}).`;
}

function belongsToPaper(question: ArchiveQuestion, candidate: ArchiveQuestion): boolean {
	// Practice-bank entries have negative numbers and are shared by every year.
	if (candidate.number < 0) return true;
	return questionYear(candidate) === questionYear(question);
}

/**
 * Which angle is the concept-specific next stage for a problem. The other
 * angle remains available as an alternative on the post-reveal practice page.
 */
const nextStageGroup: Record<number, 0 | 1> = {
	1: 0,
	2: 0,
	3: 0,
	4: 1,
	5: 1,
	6: 0,
	7: 1,
	8: 0,
	9: 0,
	10: 0,
	11: 1,
	12: 0,
	13: 0,
	14: 1,
	15: 0,
	16: 1,
	17: 0,
	18: 1,
	19: 0,
	20: 1,
	21: 0,
	22: 1,
	23: 1,
	24: 1,
	25: 0,
	26: 1,
	27: 0,
	28: 0,
	29: 1,
	30: 0,
	31: 0,
	32: 1,
	33: 1,
	34: 0,
	35: 0,
	36: 0,
	37: 0,
	38: 1,
	39: 0,
	40: 0
};

const byKit = allQuestions.reduce<Record<KitId, ArchiveQuestion[]>>(
	(acc, question) => {
		acc[question.kit].push(question);
		return acc;
	},
	{ analysis: [], 'analysis-geometry': [], algebra: [], linear: [], combinatorics: [] }
);

for (const kit of Object.values(topicKits)) {
	if (kit.extra_questions) byKit[kit.id].push(...kit.extra_questions);
}

type RelatedQuestion = {
	id: string;
	concept_md: string;
	prompt_md: string;
	kind: 'mcq' | 'true_false' | 'short_answer' | 'multi_choice';
	options?: Array<{ id: string; text_md: string }>;
	answer: ArchiveQuestion['answer'];
	explanation_md: string;
	source_md: string;
};

function cleanAnswer(answer: ArchiveQuestion['answer']): ArchiveQuestion['answer'] {
	const copy = { ...answer };
	if ('accept' in copy && Array.isArray(copy.accept)) {
		copy.accept = [...new Set(copy.accept)];
	}
	return copy;
}

function relatedFrom(question: ArchiveQuestion): RelatedQuestion[] {
	const base = {
		concept_md: question.title,
		explanation_md: question.explanation_md,
		source_md:
			question.number > 0
				? `${questionYear(question)} written-test archive, Q${question.number}`
				: 'Practice bank drill'
	};
	if (question.format === 'true_false_pair') {
		const values = question.answer.type === 'boolean_pair' ? question.answer.value : [false, false];
		return (question.assertions ?? []).map((assertion, index) => ({
			...base,
			id: `${question.id}-${assertion.id}`,
			prompt_md: `${question.prompt_md}\n\nAssertion (${assertion.id}): ${assertion.text_md}`,
			kind: 'true_false' as const,
			answer: { type: 'boolean' as const, value: values[index] ?? false }
		}));
	}
	if (question.format === 'multi_select') {
		return [
			{
				...base,
				id: question.id,
				prompt_md: question.prompt_md,
				kind: 'multi_choice' as const,
				options: question.options ?? [],
				answer: cleanAnswer(question.answer)
			}
		];
	}
	return [
		{
			...base,
			id: question.id,
			prompt_md: question.prompt_md,
			kind: 'short_answer' as const,
			answer: cleanAnswer(question.answer)
		}
	];
}

function pickFromGroup(
	question: ArchiveQuestion,
	numbers: number[],
	index: number,
	usedCandidates: Set<string>
): RelatedQuestion[] {
	const samePaper = byKit[question.kit].filter(
		(candidate) =>
			candidate.id !== question.id &&
			belongsToPaper(question, candidate) &&
			!usedCandidates.has(candidate.id)
	);
	const groupCandidates = samePaper.filter((candidate) => numbers.includes(candidate.number));
	// Older papers do not follow the 2025 topic-number map. Fall back to the
	// whole same-paper kit rather than pulling in questions from another year.
	const candidates = groupCandidates.length >= 3 ? groupCandidates : samePaper;
	if (candidates.length < 3) {
		throw new Error(
			`${question.id}: angle group [${numbers.join(', ')}] has only ${candidates.length} unused source questions`
		);
	}
	const start = index % candidates.length;
	const chosen: RelatedQuestion[] = [];
	for (let offset = 0; chosen.length < 3 && offset < candidates.length; offset += 1) {
		const candidate = candidates[(start + offset) % candidates.length];
		usedCandidates.add(candidate.id);
		const entries = relatedFrom(candidate);
		chosen.push(entries[(index + offset) % entries.length]);
	}
	if (chosen.length < 3) {
		throw new Error(`${question.id}: could not build three distinct angle scenes`);
	}
	return chosen;
}

function pickRelated(question: ArchiveQuestion, index: number): RelatedQuestion[] {
	const kit = topicKits[question.kit];
	if (!kit) throw new Error(`${question.id}: unknown kit ${question.kit}`);
	const usedCandidates = new Set<string>();
	return [
		...pickFromGroup(question, kit.angle_groups[0], index, usedCandidates),
		...pickFromGroup(question, kit.angle_groups[1], index + 1, usedCandidates)
	];
}

function bridge(kit: TopicKit) {
	return {
		level: 0,
		kind: 'choice_bridge',
		label: 'The Door',
		graded: false,
		thread_md: kit.bridge_thread_md,
		prompt_md: kit.bridge_prompt_md,
		options: [
			{
				id: 'visual',
				label_md: 'Show me the refresher',
				payload: { type: 'visual', content_md: kit.bridge_content_md }
			},
			{
				id: 'ready',
				label_md: 'I’ve got this — go to the problem',
				payload: { type: 'ready' }
			}
		]
	};
}

function warmupLevels(kit: TopicKit) {
	return [
		{
			level: 1,
			kind: 'true_false',
			label: 'The Spark',
			graded: true,
			thread_md: kit.true_false.thread_md,
			prompt_md: kit.true_false.prompt_md,
			clue_md: kit.true_false.clue_md,
			answer: { type: 'boolean', value: kit.true_false.answer },
			feedback: kit.true_false.feedback,
			support_md: kit.true_false.support_md,
			concept_md: kit.true_false.concept_md,
			source_md: kit.true_false.source_md
		},
		{
			level: 2,
			kind: 'mcq',
			label: 'The Concept',
			graded: true,
			thread_md: kit.mcq.thread_md,
			prompt_md: kit.mcq.prompt_md,
			clue_md: kit.mcq.clue_md,
			answer: { type: 'choice', value: kit.mcq.answer },
			options: kit.mcq.options,
			support_md: kit.mcq.support_md,
			concept_md: kit.mcq.concept_md,
			source_md: kit.mcq.source_md
		},
		{
			level: 3,
			kind: 'short_answer',
			label: 'The Technique',
			graded: true,
			thread_md: kit.short_answer.thread_md,
			prompt_md: kit.short_answer.prompt_md,
			clue_md: kit.short_answer.clue_md,
			answer: kit.short_answer.answer,
			feedback: kit.short_answer.feedback,
			support_md: kit.short_answer.support_md,
			concept_md: kit.short_answer.concept_md,
			source_md: kit.short_answer.source_md
		}
	];
}

function centralLevel(question: ArchiveQuestion) {
	const year = questionYear(question);
	const hint =
		archiveHints[question.id] ??
		'Work from the definitions in the statement, then test the simplest example that satisfies every hypothesis.';
	const common = {
		level: 4,
		label: 'The Masterstroke',
		graded: true,
		masterstroke: true,
		thread_md: 'Now the central problem. Read every hypothesis before computing.',
		prompt_md: question.prompt_md,
		clue_md: hint,
		support_md: hint,
		reveal_md: question.explanation_md,
		portfolio_prompt_md: `Which definition or theorem did you use first in this problem, and where would the argument stop working if that hypothesis were removed?`
	};
	if (question.format === 'true_false_pair') {
		return {
			...common,
			kind: 'true_false_pair',
			assertions: question.assertions,
			answer: cleanAnswer(question.answer),
			feedback: {
				correct: {
					error_class: null,
					validation: 'The official key agrees with your pair of truth values.',
					refinement: null,
					guiding_question: 'Which assertion depended on a different hypothesis from the other?'
				},
				incorrect: {
					error_class: `archive-pair-${year}-${question.number}`,
					validation: 'At least one truth value does not match the official key.',
					refinement: hint,
					guiding_question: 'Which assertion is local, and which is global?'
				}
			}
		};
	}
	if (question.format === 'multi_select') {
		const correct = new Set(question.answer.type === 'multi_choice' ? question.answer.value : []);
		return {
			...common,
			kind: 'short_answer',
			answer: cleanAnswer(question.answer),
			options: (question.options ?? []).map((option) => ({
				id: option.id,
				text_md: option.text_md,
				feedback: correct.has(option.id)
					? {
							error_class: null,
							validation: 'This statement matches the official key.',
							refinement: null,
							guiding_question: 'Can you justify this statement directly from the hypotheses?'
						}
					: {
							error_class: `archive-option-${year}-${question.number}-${option.id}`,
							validation: 'This statement does not match the official key.',
							refinement: hint,
							guiding_question: 'Which hypothesis would have to change for this statement to hold?'
						}
			})),
			feedback: {
				correct: {
					error_class: null,
					validation: 'Your selection matches the official key.',
					refinement: null,
					guiding_question: 'Which selected statement was the easiest to justify?'
				},
				incorrect: {
					error_class: `archive-select-${year}-${question.number}`,
					validation: 'At least one selected statement does not match the official key.',
					refinement: hint,
					guiding_question: 'Can you eliminate one statement using a single counterexample?'
				}
			}
		};
	}
	return {
		...common,
		kind: 'short_answer',
		answer: cleanAnswer(question.answer),
		feedback: {
			correct: {
				error_class: null,
				validation: 'Your answer matches the official key.',
				refinement: null,
				guiding_question: 'Which step in your solution was the decisive one?'
			},
			incorrect: {
				error_class: `archive-answer-${year}-${question.number}`,
				validation: 'Your answer does not match the official key yet.',
				refinement: hint,
				guiding_question: 'Which hypothesis or definition have you not used?'
			}
		}
	};
}

function makeProblem(question: ArchiveQuestion, index: number) {
	const kit = topicKits[question.kit];
	if (!kit) throw new Error(`${question.id}: unknown kit ${question.kit}`);
	const year = questionYear(question);
	const related = pickRelated(question, index);
	const angles = kit.angles.map((angle, angleIndex) => ({
		...angle,
		question_ids: related.slice(angleIndex * 3, angleIndex * 3 + 3).map((entry) => entry.id)
	}));
	const nextStage = angles[nextStageGroup[question.number] ?? 0] ?? angles[0];
	const paperFormat =
		question.format === 'true_false_pair'
			? 'true_false'
			: question.format === 'multi_select'
				? 'multi_select'
				: 'short_answer';
	return {
		schema_version: 1,
		id: question.id,
		meta: {
			exam: 'NBHM',
			year,
			number: question.number,
			topic: question.topic,
			source_type: 'nbhm',
			is_real_past_paper: true,
			source_attribution: sourceFor(question),
			difficulty: 'stretch',
			paper_format: paperFormat,
			part: question.part,
			section: question.section,
			official_answer_md: question.official_answer_md,
			...(question.answer_variants
				? { answer_variants: [...new Set(question.answer_variants)] }
				: {})
		},
		card: {
			title: question.title,
			blurb_md: question.blurb_md,
			icon: question.icon
		},
		levels: [bridge(kit), ...warmupLevels(kit), centralLevel(question)],
		related_questions: related,
		angles,
		next_stage: { angle_id: nextStage.id }
	};
}

const index = JSON.parse(readFileSync(INDEX, 'utf8')) as {
	schema_version: number;
	problems: Array<{ id: string; file: string }>;
};
const seen = new Set(index.problems.map((entry) => entry.id));
let added = 0;
let skipped = 0;

mkdirSync(PROBLEMS, { recursive: true });

for (const [indexPosition, question] of allQuestions.entries()) {
	const filename = `${question.id}.json`;
	const path = join(PROBLEMS, filename);
	// Never overwrite an existing hand-finished archive problem. New years
	// are generated because their files do not exist yet.
	if (question.existing || existsSync(path)) {
		skipped += 1;
		continue;
	}
	const problem = makeProblem(question, indexPosition);
	writeFileSync(path, `${JSON.stringify(problem, null, '\t')}\n`);
	if (!seen.has(question.id)) {
		index.problems.push({ id: question.id, file: `problems/${filename}` });
		seen.add(question.id);
		added += 1;
	}
}

writeFileSync(INDEX, `${JSON.stringify(index, null, '\t')}\n`);
console.log(
	`Archive import complete: ${allQuestions.filter((entry) => !entry.existing).length} generated, ${added} new index entries, ${skipped} existing questions kept.`
);
