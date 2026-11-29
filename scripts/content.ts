import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { isVisualId } from '../src/lib/visual-registry';

export const ROOT = resolve(import.meta.dirname, '..');
export const CONTENT_DIR = join(ROOT, 'content');

export type PrerequisiteProbeFile = {
	id: string;
	prompt_md: string;
	kind: 'mcq' | 'true_false' | 'short_answer';
	options?: Array<{ id: string; text_md: string }>;
	answer: { type: string; value: unknown; tolerance?: number; accept?: string[] };
	explanation_md: string;
};

export type PrerequisiteFile = {
	id: string;
	label_md: string;
	teach_md: string;
	source_md: string;
	visual_id?: string;
	probes: PrerequisiteProbeFile[];
};

export type ProblemFile = {
	schema_version: number;
	id: string;
	meta: Record<string, unknown>;
	card: { title: string; blurb_md: string };
	levels: LevelFile[];
	related_questions?: Array<{
		id: string;
		concept_md: string;
		prompt_md: string;
		kind?: 'mcq' | 'true_false' | 'short_answer' | 'multi_choice';
		options?: Array<{ id: string; text_md: string }>;
		answer: { type: string; value: unknown; tolerance?: number; accept?: string[] };
		explanation_md: string;
		source_md: string;
		visual_id?: string;
		lean_theorem?: string;
		lean_statement_md?: string;
	}>;
	angles?: Array<{
		id: string;
		label_md: string;
		why_md: string;
		source_md: string;
		guidance: { nudge_md: string; structure_md: string; example_md: string };
		finish: {
			prompt_md: string;
			kind: 'mcq' | 'short_answer';
			options?: Array<{ id: string; text_md: string }>;
			answer: { type: string; value: unknown; tolerance?: number; accept?: string[] };
			explanation_md: string;
		};
		question_ids: string[];
	}>;
	next_stage?: {
		angle_id: string;
	};
};

export type LevelFile = {
	level: number;
	kind: 'choice_bridge' | 'true_false' | 'mcq' | 'short_answer' | 'true_false_pair' | 'proof';
	label: string;
	graded: boolean;
	thread_md: string;
	prompt_md: string;
	answer?: {
		type: string;
		value?: unknown;
		tolerance?: number;
		accept?: string[];
		rubric_md?: string;
		key_md?: string;
		lean_theorem?: string;
		lean_statement_md?: string;
	};
	feedback?: {
		correct: FeedbackFile;
		incorrect: FeedbackFile;
	};
	assertions?: Array<{ id: string; text_md: string }>;
	options?: Array<{
		id: string;
		label_md?: string;
		text_md?: string;
		payload?: {
			type: 'visual' | 'video' | 'ready';
			content_md?: string;
			url?: string;
			note?: string;
		};
		feedback?: FeedbackFile;
	}>;
	support_md?: string;
	reveal_md?: string;
	portfolio_prompt_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite_id?: string;
	prerequisite?: PrerequisiteFile;
	[key: string]: unknown;
};

export type FeedbackFile = {
	error_class: string | null;
	validation: string;
	refinement: string | null;
	guiding_question: string;
	angle_id?: string;
};

const COPY_KEYS = new Set([
	'validation',
	'refinement',
	'guiding_question',
	'thread_md',
	'reveal_md',
	'portfolio_prompt_md',
	'blurb_md',
	'prompt_md',
	'text_md',
	'label_md',
	'content_md',
	'support_md',
	'concept_md',
	'source_md',
	'clue_md',
	'note',
	'title',
	'label',
	'source_attribution',
	'statement_md',
	'scope_md',
	'explanation_md',
	'lean_statement_md',
	'rubric_md',
	'key_md',
	'why_md',
	'nudge_md',
	'structure_md',
	'example_md'
]);

/** These fields are visible before the final reveal, so they must not name the exam. */
const PRE_REVEAL_COPY_KEYS = new Set([
	'validation',
	'refinement',
	'guiding_question',
	'thread_md',
	'blurb_md',
	'prompt_md',
	'text_md',
	'label_md',
	'content_md',
	'support_md',
	'concept_md',
	'source_md',
	'clue_md',
	'note',
	'title',
	'label',
	'why_md',
	'nudge_md',
	'structure_md',
	'example_md'
]);

const BANNED_WORDS = [
	'wrong',
	'incorrect',
	'error',
	'failed',
	'failure',
	'bad',
	'stupid',
	'dumb',
	'useless',
	'shame'
];

const VIDEO_HOSTS = ['youtube.com', 'www.youtube.com', 'youtu.be', 'vimeo.com', 'archive.org'];

export function loadIndex(): Array<{ id: string; file: string }> {
	const index = JSON.parse(readFileSync(join(CONTENT_DIR, 'index.json'), 'utf8')) as {
		problems: Array<{ id: string; file: string }>;
	};
	return index.problems;
}

export function loadPrerequisites(): { prerequisites: PrerequisiteFile[]; errors: string[] } {
	const file = 'prerequisites.json';
	const errors: string[] = [];
	let raw: { schema_version?: number; prerequisites?: PrerequisiteFile[] };
	try {
		raw = JSON.parse(readFileSync(join(CONTENT_DIR, file), 'utf8')) as typeof raw;
	} catch (err) {
		return { prerequisites: [], errors: [`${file}: cannot read or parse JSON — ${(err as Error).message}`] };
	}
	if (raw.schema_version !== 1) errors.push(`${file}: schema_version must be 1`);
	if (!Array.isArray(raw.prerequisites)) {
		return { prerequisites: [], errors: [...errors, `${file}: prerequisites must be an array`] };
	}

	const seen = new Set<string>();
	for (const [index, prerequisite] of raw.prerequisites.entries()) {
		const where = `${file} prerequisites[${index}]`;
		if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(prerequisite.id)) {
			errors.push(`${where}: invalid id "${prerequisite.id}"`);
		}
		if (seen.has(prerequisite.id)) errors.push(`${where}: duplicate id "${prerequisite.id}"`);
		seen.add(prerequisite.id);
		if (!prerequisite.label_md?.trim()) errors.push(`${where}: label_md is required`);
		if (!prerequisite.teach_md?.trim()) errors.push(`${where}: teach_md is required`);
		if (!prerequisite.source_md?.trim()) errors.push(`${where}: source_md is required`);
		if (prerequisite.visual_id && !isVisualId(prerequisite.visual_id)) {
			errors.push(`${where}: unknown visual_id "${prerequisite.visual_id}"`);
		}
		const probeIds = new Set<string>();
		if (!Array.isArray(prerequisite.probes) || prerequisite.probes.length < 2 || prerequisite.probes.length > 3) {
			errors.push(`${where}: expected two or three probes`);
			continue;
		}
		for (const [probeIndex, probe] of prerequisite.probes.entries()) {
			const probeWhere = `${where}.probes[${probeIndex}]`;
			if (!probe.id || probeIds.has(probe.id)) {
				errors.push(`${probeWhere}: id must be unique and present`);
			}
			probeIds.add(probe.id);
			if (!probe.prompt_md?.trim()) errors.push(`${probeWhere}: prompt_md is required`);
			if (!probe.explanation_md?.trim()) errors.push(`${probeWhere}: explanation_md is required`);
			const optionIds = (probe.options ?? []).map((option) => option.id);
			if (probe.kind === 'mcq') {
				if (optionIds.length < 2 || optionIds.length > 6) {
					errors.push(`${probeWhere}: mcq needs two to six options`);
				}
				if (new Set(optionIds).size !== optionIds.length) {
					errors.push(`${probeWhere}: duplicate option ids`);
				}
				if (probe.answer.type !== 'choice' || !optionIds.includes(String(probe.answer.value))) {
					errors.push(`${probeWhere}: mcq answer must be an option id`);
				}
			} else if (probe.kind === 'true_false') {
				if (probe.answer.type !== 'boolean' || typeof probe.answer.value !== 'boolean') {
					errors.push(`${probeWhere}: true_false answer must be a boolean`);
				}
			} else if (probe.kind === 'short_answer') {
				if (!['number', 'text'].includes(probe.answer.type)) {
					errors.push(`${probeWhere}: short_answer answer must be number or text`);
				}
			} else {
				errors.push(`${probeWhere}: unknown kind "${probe.kind}"`);
			}
		}
	}

	errors.push(
		...raw.prerequisites.flatMap((prerequisite, index) =>
			checkCopyValue(prerequisite, `prerequisites[${index}]`, file)
		)
	);

	return { prerequisites: raw.prerequisites, errors };
}

export function loadContent(): {
	problems: ProblemFile[];
	errors: string[];
	prerequisites: PrerequisiteFile[];
} {
	const errors: string[] = [];
	const { prerequisites, errors: prerequisiteErrors } = loadPrerequisites();
	errors.push(...prerequisiteErrors);
	const prerequisiteById = new Map(prerequisites.map((entry) => [entry.id, entry]));
	const schema = JSON.parse(
		readFileSync(join(CONTENT_DIR, 'schema', 'problem.schema.json'), 'utf8')
	);
	const ajv = new Ajv2020({ allErrors: true, strict: false });
	addFormats(ajv);
	const validate = ajv.compile(schema);

	const problems: ProblemFile[] = [];
	const seen = new Set<string>();
	const entries = loadIndex();

	for (const entry of entries) {
		const path = join(CONTENT_DIR, entry.file);
		let problem: ProblemFile;
		try {
			problem = JSON.parse(readFileSync(path, 'utf8')) as ProblemFile;
		} catch (err) {
			errors.push(`${entry.file}: cannot read or parse JSON — ${(err as Error).message}`);
			continue;
		}

		if (!validate(problem)) {
			for (const issue of validate.errors ?? []) {
				errors.push(`${entry.file}${issue.instancePath}: ${issue.message}`);
			}
			continue;
		}

		if (problem.id !== entry.id) {
			errors.push(`${entry.file}: id "${problem.id}" does not match index id "${entry.id}"`);
		}
		if (seen.has(problem.id)) {
			errors.push(`${entry.file}: duplicate problem id "${problem.id}"`);
		}
		seen.add(problem.id);

		errors.push(...checkCrossField(problem, entry.file, prerequisiteById));
		errors.push(...checkCopy(problem, entry.file));

		// Resolve shared prerequisite clinics into the stored problem payload so
		// the server can serve them without a second content lookup.
		problem.levels = problem.levels.map((level) => {
			if (!level.prerequisite_id) return level;
			const prerequisite = prerequisiteById.get(level.prerequisite_id);
			return prerequisite ? { ...level, prerequisite } : level;
		});

		problems.push(problem);
	}

	const indexed = new Set(entries.map((entry) => entry.file));
	const onDisk = readdirSync(join(CONTENT_DIR, 'problems'))
		.filter((name: string) => name.endsWith('.json'))
		.map((name: string) => `problems/${name}`);
	for (const file of onDisk) {
		if (!indexed.has(file)) {
			errors.push(`${file}: present on disk but missing from index.json`);
		}
	}

	return { problems, errors, prerequisites };
}

function checkCrossField(
	problem: ProblemFile,
	file: string,
	prerequisiteIds: Map<string, PrerequisiteFile>
): string[] {
	const errors: string[] = [];
	if (problem.meta.is_real_past_paper && problem.meta.source_type !== 'nbhm') {
		errors.push(`${file}: a real past paper must use source_type "nbhm"`);
	}
	if (problem.meta.source_type === 'nbhm' && !problem.meta.is_real_past_paper) {
		errors.push(`${file}: source_type "nbhm" must be a real past paper`);
	}
	const verification = problem.meta.verification as
		| { theorem?: unknown; status?: unknown; axioms?: unknown }
		| undefined;
	if (verification) {
		const theorem = String(verification.theorem ?? '');
		if (!theorem.startsWith('NbhmVerify.')) {
			errors.push(`${file}: meta.verification.theorem must name a NbhmVerify theorem`);
		}
		if (!Array.isArray(verification.axioms) || verification.axioms.length === 0) {
			errors.push(`${file}: meta.verification.axioms must record the #print axioms output`);
		}
		if (verification.status !== 'checked' && verification.status !== 'partial') {
			errors.push(`${file}: meta.verification.status must be "checked" or "partial"`);
		}
	}

	const related = problem.related_questions ?? [];
	if (related.length > 0) {
		const ids = new Set<string>();
		for (const [index, question] of related.entries()) {
			const where = `${file} related_questions[${index}]`;
			if (ids.has(question.id)) {
				errors.push(`${where}: duplicate id "${question.id}"`);
			}
			ids.add(question.id);
			const optionIds = (question.options ?? []).map((option) => option.id);
			if (new Set(optionIds).size !== optionIds.length) {
				errors.push(`${where}: duplicate option ids`);
			}
			if (question.answer.type === 'choice') {
				if (!optionIds.includes(String(question.answer.value))) {
					errors.push(`${where}: answer "${question.answer.value}" is not an option id`);
				}
			}
			if (question.answer.type === 'multi_choice') {
				const values = Array.isArray(question.answer.value) ? question.answer.value : [];
				for (const value of values) {
					if (!optionIds.includes(String(value))) {
						errors.push(`${where}: answer "${value}" is not an option id`);
					}
				}
			}
			if (!question.concept_md.trim()) {
				errors.push(`${where}: concept_md is required`);
			}
			if (question.lean_theorem && !question.lean_theorem.startsWith('NbhmVerify.')) {
				errors.push(`${where}: lean_theorem must name a NbhmVerify theorem`);
			}
			if (!question.source_md.trim()) {
				errors.push(`${where}: source_md is required`);
			}
			if (question.visual_id && !isVisualId(question.visual_id)) {
				errors.push(`${where}: unknown visual_id "${question.visual_id}"`);
			}
		}
	}

	const angles = problem.angles ?? [];
	const angleIds = new Set<string>();
	const angleQuestionIds = new Set<string>();
	if (angles.length < 2) {
		errors.push(`${file}: expected at least two angles around the Masterstroke`);
	}
	for (const [index, angle] of angles.entries()) {
		const where = `${file} angles[${index}]`;
		if (angleIds.has(angle.id)) errors.push(`${where}: duplicate angle id "${angle.id}"`);
		angleIds.add(angle.id);
		if (angle.question_ids.length !== 3) {
			errors.push(`${where}: an angle needs exactly three scenes`);
		}
		for (const questionId of angle.question_ids) {
			if (!related.some((question) => question.id === questionId)) {
				errors.push(`${where}: scene "${questionId}" is not in related_questions`);
			}
			if (angleQuestionIds.has(questionId)) {
				errors.push(`${where}: scene "${questionId}" belongs to more than one angle`);
			}
			angleQuestionIds.add(questionId);
		}
		const finishOptionIds = (angle.finish.options ?? []).map((option) => option.id);
		if (angle.finish.answer.type === 'choice' && !finishOptionIds.includes(String(angle.finish.answer.value))) {
			errors.push(`${where}: finish answer "${angle.finish.answer.value}" is not an option id`);
		}
		if (angle.finish.kind === 'mcq' && finishOptionIds.length < 2) {
			errors.push(`${where}: an mcq finish needs at least two options`);
		}
	}
	for (const question of related) {
		if (!angleQuestionIds.has(question.id)) {
			errors.push(`${file}: related question "${question.id}" is not placed in an angle`);
		}
	}

	if (!problem.next_stage) {
		errors.push(`${file}: next_stage is required so a miss always has a concept follow-up`);
	} else if (!angleIds.has(problem.next_stage.angle_id)) {
		errors.push(
			`${file}: next_stage names unknown angle "${problem.next_stage.angle_id}"`
		);
	}

	if (problem.levels.length !== 5) {
		errors.push(`${file}: expected 5 levels, found ${problem.levels.length}`);
		return errors;
	}

	problem.levels.forEach((level, index) => {
		const where = `${file} level ${index}`;
		if (level.level !== index) {
			errors.push(`${where}: declared level ${level.level} but sits at index ${index}`);
		}
		if (level.graded !== (index > 0)) {
			errors.push(`${where}: graded should be ${index > 0}`);
		}
		if (level.prerequisite_id && !prerequisiteIds.has(level.prerequisite_id)) {
			errors.push(`${where}: unknown prerequisite_id "${level.prerequisite_id}"`);
		}
		if (level.prerequisite_id && (index < 1 || index > 3)) {
			errors.push(`${where}: prerequisite clinics belong to warmup levels 1–3`);
		}
		if (level.visual_id && !isVisualId(level.visual_id)) {
			errors.push(`${where}: unknown visual_id "${level.visual_id}"`);
		}

		if (level.kind === 'mcq') {
			const options = level.options ?? [];
			const ids = options.map((option) => option.id);
			if (new Set(ids).size !== ids.length) {
				errors.push(`${where}: duplicate option ids`);
			}
			const correct = options.filter((option) => option.feedback?.error_class === null);
			if (correct.length !== 1) {
				errors.push(`${where}: expected exactly one correct option, found ${correct.length}`);
			}
			if (level.answer && !ids.includes(String(level.answer.value))) {
				errors.push(`${where}: answer "${level.answer.value}" is not an option id`);
			}
			if (correct[0] && level.answer && correct[0].id !== level.answer.value) {
				errors.push(
					`${where}: answer "${level.answer.value}" does not match correct option "${correct[0].id}"`
				);
			}
			for (const option of options) {
				if (option.feedback?.error_class === null && option.feedback.refinement !== null) {
					errors.push(`${where}: correct option "${option.id}" must not carry refinement copy`);
				}
				if (option.feedback?.error_class && !option.feedback.refinement) {
					errors.push(`${where}: option "${option.id}" needs refinement copy`);
				}
				if (option.feedback?.angle_id && !angleIds.has(option.feedback.angle_id)) {
					errors.push(`${where}: option "${option.id}" names unknown angle "${option.feedback.angle_id}"`);
				}
			}
		}

		if (level.level === 4 && level.kind === 'short_answer' && level.answer?.type === 'multi_choice') {
			const optionIds = (level.options ?? []).map((option) => option.id);
			const values = Array.isArray(level.answer.value) ? level.answer.value : [];
			if (values.length === 0) {
				errors.push(`${where}: multi-choice answer needs at least one letter`);
			}
			for (const value of values) {
				if (!optionIds.includes(String(value))) {
					errors.push(`${where}: answer "${value}" is not an option id`);
				}
			}
		}

		if (level.kind === 'true_false_pair') {
			const assertions = level.assertions ?? [];
			if (assertions.length !== 2) {
				errors.push(`${where}: a true/false pair needs exactly two assertions`);
			}
			const values = Array.isArray(level.answer?.value) ? level.answer.value : [];
			if (values.length !== 2 || values.some((value) => typeof value !== 'boolean')) {
				errors.push(`${where}: true/false pair answer must be two booleans`);
			}
		}

		if (level.kind === 'proof') {
			if (!level.answer?.rubric_md) {
				errors.push(`${where}: proof needs a self-check rubric`);
			}
			if (!level.answer?.key_md) {
				errors.push(`${where}: proof needs an official key or reference solution`);
			}
			if (level.answer?.lean_theorem && !level.answer.lean_theorem.startsWith('NbhmVerify.')) {
				errors.push(`${where}: lean_theorem must name a NbhmVerify theorem`);
			}
		}

		if (
			level.kind === 'true_false' ||
			level.kind === 'short_answer' ||
			level.kind === 'true_false_pair' ||
			level.kind === 'proof'
		) {
			if (level.feedback?.correct?.error_class !== null) {
				errors.push(`${where}: correct feedback must have a null error_class`);
			}
			if (typeof level.feedback?.incorrect?.error_class !== 'string') {
				errors.push(`${where}: incorrect feedback must name an error_class`);
			}
			if (!level.feedback?.incorrect?.refinement) {
				errors.push(`${where}: incorrect feedback needs refinement copy`);
			}
			if (
				level.feedback?.incorrect?.angle_id &&
				!angleIds.has(level.feedback.incorrect.angle_id)
			) {
				errors.push(
					`${where}: incorrect feedback names unknown angle "${level.feedback.incorrect.angle_id}"`
				);
			}
		}

		if (level.kind === 'choice_bridge') {
			const options = level.options ?? [];
			if (options.length < 2 || options.length > 3) {
				errors.push(`${where}: bridge must offer two or three choices`);
			}
			if (!options.some((option) => option.payload?.type === 'visual')) {
				errors.push(`${where}: bridge needs a visual refresher option`);
			}
			if (options.filter((option) => option.payload?.type === 'ready').length !== 1) {
				errors.push(`${where}: bridge needs exactly one ready option`);
			}
			for (const option of options) {
				const url = option.payload?.url;
				if (!url) continue;
				let host = '';
				try {
					host = new URL(url).host;
				} catch {
					errors.push(`${where}: invalid video URL "${url}"`);
					continue;
				}
				if (!VIDEO_HOSTS.includes(host)) {
					errors.push(`${where}: video host "${host}" is not whitelisted`);
				}
			}
		}
	});

	return errors;
}

function checkCopyValue(value: unknown, path: string, file: string): string[] {
	const errors: string[] = [];
	const walk = (current: unknown, currentPath: string) => {
		if (Array.isArray(current)) {
			current.forEach((child, index) => walk(child, `${currentPath}[${index}]`));
			return;
		}
		if (current && typeof current === 'object') {
			for (const [key, child] of Object.entries(current)) {
				if (COPY_KEYS.has(key) && typeof child === 'string') {
					const lower = child.toLowerCase();
					for (const word of BANNED_WORDS) {
						if (new RegExp(`\\b${word}\\b`, 'i').test(lower)) {
							errors.push(`${file} ${currentPath}.${key}: uses harsh word "${word}"`);
						}
					}
					if (PRE_REVEAL_COPY_KEYS.has(key) && /\bnbhm\b/i.test(child)) {
						errors.push(`${file} ${currentPath}.${key}: names the exam before the reveal`);
					}
				} else {
					walk(child, `${currentPath}.${key}`);
				}
			}
		}
	};
	walk(value, path);
	return errors;
}

function checkCopy(problem: ProblemFile, file: string): string[] {
	return checkCopyValue(problem, 'problem', file);
}
