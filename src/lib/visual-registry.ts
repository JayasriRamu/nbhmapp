/**
 * The hand-authored diagram registry. Content may only name these visuals.
 * The SVG components live in components/visuals and stay theme-aware.
 */
export const VISUAL_IDS = [
	'choice-fork',
	'covering-sheets',
	'cube-collapse',
	'number-line-supremum',
	'supremum-sketch',
	'cyclic-subgroups'
] as const;

export type VisualId = (typeof VISUAL_IDS)[number];

export const VISUAL_LABELS: Record<VisualId, string> = {
	'choice-fork': 'A path splitting into three possible routes',
	'covering-sheets': 'A base circle with three lifted sheets stacked above it',
	'cube-collapse': 'A cube collapsing along one direction onto a smaller quotient space',
	'number-line-supremum': 'A number line with points approaching an open endpoint at two',
	'supremum-sketch':
		'A set of points below a dashed ceiling, with an unknown least upper bound',
	'cyclic-subgroups': 'A cyclic group drawn as a hexagon with one highlighted subgroup'
};

export function isVisualId(value: string): value is VisualId {
	return (VISUAL_IDS as readonly string[]).includes(value);
}
