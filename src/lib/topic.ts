export function titleCase(value: string): string {
	return value
		.split('-')
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(' ');
}

export function topicLabel(topic: string): string {
	return topic.split('/').map(titleCase).join(' · ');
}

const TOPIC_GLYPHS: Record<string, string> = {
	algebra: '⊕',
	'algebraic-topology': '∮',
	calculus: '∫',
	'real-analysis': '∑',
	'linear-algebra': '◇',
	'group-theory': '⧉',
	combinatorics: '⋔',
	'number-theory': '≡',
	'differential-equations': '∂',
	'complex-analysis': '∞',
	'functional-analysis': 'ℱ',
	'measure-theory': 'μ',
	sequences: '⋯'
};

/** A small mathematical marker for a topic, used beside titles and on cards. */
export function topicGlyph(topic: string): string {
	const slug = topic.split('/')[0] ?? '';
	return TOPIC_GLYPHS[slug] ?? '∴';
}

const ACT_GLYPHS = ['⌂', '✦', '◇', '△', '✶'];

/** A marker for one of the five steps: Door, Spark, Concept, Technique, Final. */
export function actGlyph(level: number): string {
	return ACT_GLYPHS[level] ?? '✦';
}

export type ActMeta = {
	number: string;
	title: string;
	note: string;
	glyph: string;
};

export function actForLevel(level: number): ActMeta {
	if (level === 0) {
		return { number: 'Phase I', title: 'The Door', note: 'Choose a way in.', glyph: actGlyph(0) };
	}
	if (level === 4) {
		return {
			number: 'Phase III',
			title: 'The Masterstroke',
			note: 'The final problem.',
			glyph: actGlyph(4)
		};
	}
	return { number: 'Phase II', title: 'The Three Ways', note: 'A warmup branch.', glyph: actGlyph(level) };
}
