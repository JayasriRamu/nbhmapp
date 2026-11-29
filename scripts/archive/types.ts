export type KitId =
	| 'analysis'
	| 'analysis-geometry'
	| 'algebra'
	| 'linear'
	| 'combinatorics';

export type ArchiveAnswer =
	| { type: 'boolean'; value: boolean }
	| { type: 'boolean_pair'; value: [boolean, boolean] }
	| { type: 'number'; value: number; accept?: string[] }
	| { type: 'text' | 'expression' | 'set'; value: string; accept?: string[] }
	| { type: 'multi_choice'; value: string[] }
	| { type: 'choice'; value: string };

export type ArchiveOption = { id: string; text_md: string };

export type ArchiveQuestion = {
	id: string;
	/** Written-test year. Defaults to 2025 for the original archive batch. */
	year?: number;
	number: number;
	part: string;
	section: string;
	kit: KitId;
	topic: string;
	title: string;
	blurb_md: string;
	icon: string;
	prompt_md: string;
	format: 'multi_select' | 'short_answer' | 'true_false_pair';
	options?: ArchiveOption[];
	assertions?: Array<{ id: string; text_md: string }>;
	answer: ArchiveAnswer;
	official_answer_md: string;
	answer_variants?: string[];
	explanation_md: string;
	existing?: boolean;
};

export type FeedbackCopy = {
	correct: {
		error_class: null;
		validation: string;
		refinement: null;
		guiding_question: string;
	};
	incorrect: {
		error_class: string;
		validation: string;
		refinement: string;
		guiding_question: string;
	};
};

export type Warmup = {
	prompt_md: string;
	thread_md: string;
	clue_md: string;
	support_md: string;
	concept_md: string;
	source_md: string;
	feedback: FeedbackCopy;
};

export type WarmupTrueFalse = Warmup & {
	answer: boolean;
};

export type WarmupMcq = Warmup & {
	options: Array<ArchiveOption & { feedback: FeedbackCopy['correct'] | FeedbackCopy['incorrect'] }>;
	answer: string;
};

export type WarmupShort = Warmup & {
	answer: ArchiveAnswer;
};

export type AngleFinish = {
	prompt_md: string;
	kind: 'mcq' | 'short_answer';
	options?: ArchiveOption[];
	answer: ArchiveAnswer;
	explanation_md: string;
};

export type AngleTemplate = {
	id: string;
	label_md: string;
	why_md: string;
	source_md: string;
	guidance: {
		nudge_md: string;
		structure_md: string;
		example_md: string;
	};
	finish: AngleFinish;
};

export type TopicKit = {
	id: KitId;
	label: string;
	bridge_prompt_md: string;
	bridge_thread_md: string;
	bridge_content_md: string;
	icon: string;
	true_false: WarmupTrueFalse;
	mcq: WarmupMcq;
	short_answer: WarmupShort;
	angles: [AngleTemplate, AngleTemplate];
	angle_groups: [number[], number[]];
	extra_questions?: ArchiveQuestion[];
};
