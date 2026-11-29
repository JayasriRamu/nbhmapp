export type PhaseId =
	| 'analysis'
	| 'linear-algebra'
	| 'algebra'
	| 'analysis-geometry'
	| 'combinatorics';

export type PhaseMeta = {
	id: PhaseId;
	label: string;
	glyph: string;
	note: string;
};

/** The five broad phases used by the map. Topics live inside a phase. */
export const PHASES: PhaseMeta[] = [
	{
		id: 'analysis',
		label: 'Analysis',
		glyph: '∑',
		note: 'Limits, series, calculus, differential equations, and measure.'
	},
	{
		id: 'linear-algebra',
		label: 'Linear Algebra',
		glyph: '◇',
		note: 'Matrices, determinants, traces, and abstract vector spaces.'
	},
	{
		id: 'algebra',
		label: 'Algebra',
		glyph: '⊕',
		note: 'Groups, rings, number theory, and the proof studio.'
	},
	{
		id: 'analysis-geometry',
		label: 'Analysis & Geometry',
		glyph: '∞',
		note: 'Complex analysis, functional analysis, and topology.'
	},
	{
		id: 'combinatorics',
		label: 'Combinatorics',
		glyph: '⋔',
		note: 'Counting, probability, arrangements, and repeated averaging.'
	}
];

const TOPIC_ORDER = [
	'real-analysis',
	'calculus',
	'sequences',
	'differential-equations',
	'measure-theory',
	'linear-algebra',
	'algebra',
	'group-theory',
	'number-theory',
	'complex-analysis',
	'functional-analysis',
	'algebraic-topology',
	'combinatorics'
];

export function topicOrder(slug: string): number {
	const index = TOPIC_ORDER.indexOf(slug);
	return index === -1 ? TOPIC_ORDER.length : index;
}

const PHASE_BY_TOPIC: Record<string, PhaseId> = {
	'analysis': 'analysis',
	'calculus': 'analysis',
	'differential-equations': 'analysis',
	'measure-theory': 'analysis',
	'sequences': 'analysis',
	'linear-algebra': 'linear-algebra',
	'algebra': 'algebra',
	'group-theory': 'algebra',
	'number-theory': 'algebra',
	'complex-analysis': 'analysis-geometry',
	'functional-analysis': 'analysis-geometry',
	'algebraic-topology': 'analysis-geometry',
	'combinatorics': 'combinatorics'
};

/**
 * A few questions deliberately cross a topic boundary. Q16 is labelled as a
 * sequence, but its solution is a binomial averaging argument, so it lives in
 * the combinatorics phase with the probability/averaging angle.
 */
const PHASE_BY_PROBLEM: Record<string, PhaseId> = {
	'nbhm-2025-q16-repeated-averages': 'combinatorics'
};

export function phaseForProblem(problem: { id: string; topic: string }): PhaseId {
	const byProblem = PHASE_BY_PROBLEM[problem.id];
	if (byProblem) return byProblem;

	const topic = problem.topic.split('/')[0] ?? '';
	return PHASE_BY_TOPIC[topic] ?? 'analysis';
}
