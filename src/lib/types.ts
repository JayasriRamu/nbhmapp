export type Feedback = {
	error_class: string | null;
	validation: string;
	refinement: string | null;
	guiding_question: string;
	/** The missing angle this miss should open, when the author has mapped one. */
	angle_id?: string;
};

export type Badge = 'rehearsal' | 'archive';

export type BridgePayload =
	| { type: 'visual'; content_md: string }
	| { type: 'video'; url: string; note: string }
	| { type: 'ready' };

export type BridgeOption = {
	id: string;
	label_md: string;
	payload: BridgePayload;
};

export type McqOption = {
	id: string;
	text_md: string;
	feedback: Feedback;
};

/**
 * The answer formats NBHM actually uses. They are deliberately kept
 * separate so a short-answer question never gets flattened into an MCQ.
 */
export type AnswerNumber = {
	type: 'number';
	value: number;
	tolerance?: number;
	accept?: string[];
};

export type AnswerChoice = { type: 'choice'; value: string };
export type AnswerBoolean = { type: 'boolean'; value: boolean };
export type AnswerBooleanPair = { type: 'boolean_pair'; value: [boolean, boolean] };
export type AnswerMultiChoice = { type: 'multi_choice'; value: string[] };
export type AnswerText = { type: 'text'; value: string; accept?: string[] };
export type AnswerExpression = { type: 'expression'; value: string; accept?: string[] };
export type AnswerSet = { type: 'set'; value: string; accept?: string[] };

export type AnswerProof = {
	type: 'proof';
	rubric_md: string;
	key_md: string;
	lean_theorem?: string;
	lean_statement_md?: string;
};

export type AnswerPayload =
	| AnswerNumber
	| AnswerChoice
	| AnswerBoolean
	| AnswerBooleanPair
	| AnswerMultiChoice
	| AnswerText
	| AnswerExpression
	| AnswerSet
	| AnswerProof;

export type AnswerInput = 'numeric' | 'choice' | 'boolean' | 'multi_choice' | 'text' | 'proof';

export type Assertion = {
	id: string;
	text_md: string;
};

export function answerInput(answer: AnswerPayload): AnswerInput {
	switch (answer.type) {
		case 'number':
			return 'numeric';
		case 'boolean':
			return 'boolean';
		case 'boolean_pair':
			return 'boolean';
		case 'multi_choice':
			return 'multi_choice';
		case 'choice':
			return 'choice';
		case 'proof':
			return 'proof';
		default:
			return 'text';
	}
}

export type PrerequisiteOption = {
	id: string;
	text_md: string;
};

export type PrerequisiteProbe = {
	id: string;
	prompt_md: string;
	kind: 'mcq' | 'true_false' | 'short_answer';
	options?: PrerequisiteOption[];
	answer: AnswerChoice | AnswerBoolean | AnswerNumber | AnswerText;
	explanation_md: string;
};

export type Prerequisite = {
	id: string;
	label_md: string;
	teach_md: string;
	source_md: string;
	visual_id?: string;
	probes: PrerequisiteProbe[];
};

export type PublicPrerequisiteProbe = {
	id: string;
	prompt_md: string;
	kind: 'mcq' | 'true_false' | 'short_answer';
	input: 'numeric' | 'choice' | 'boolean' | 'text';
	options?: PrerequisiteOption[];
};

export type PublicPrerequisite = {
	id: string;
	label_md: string;
	teach_md: string;
	source_md: string;
	visual_id?: string;
	probes: PublicPrerequisiteProbe[];
};

export type PrerequisiteCheckResult = {
	probeId: string;
	isCorrect: boolean;
	answer: AnswerPayload;
	explanation_md: string;
};

export type Level0 = {
	level: 0;
	kind: 'choice_bridge';
	label: string;
	graded: false;
	thread_md: string;
	prompt_md: string;
	options: BridgeOption[];
	visual_id?: string;
};

export type Level1 = {
	level: 1;
	kind: 'true_false';
	label: string;
	graded: true;
	thread_md: string;
	prompt_md: string;
	answer: { type: 'boolean'; value: boolean };
	feedback: { correct: Feedback; incorrect: Feedback };
	support_md: string;
	concept_md?: string;
	source_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite?: Prerequisite;
};

export type Level2 = {
	level: 2;
	kind: 'mcq';
	label: string;
	graded: true;
	thread_md: string;
	prompt_md: string;
	answer: { type: 'choice'; value: string };
	options: McqOption[];
	support_md: string;
	concept_md?: string;
	source_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite?: Prerequisite;
};

export type Level3Mcq = {
	level: 3;
	kind: 'mcq';
	label: string;
	graded: true;
	thread_md: string;
	prompt_md: string;
	answer: { type: 'choice'; value: string };
	options: McqOption[];
	support_md: string;
	concept_md?: string;
	source_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite?: Prerequisite;
};

export type Level3Short = {
	level: 3;
	kind: 'short_answer';
	label: string;
	graded: true;
	thread_md: string;
	prompt_md: string;
	answer: { type: 'number'; value: number; tolerance?: number };
	feedback: { correct: Feedback; incorrect: Feedback };
	support_md: string;
	concept_md?: string;
	source_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite?: Prerequisite;
};

type Level4Base = {
	level: 4;
	label: string;
	graded: true;
	masterstroke: true;
	thread_md: string;
	prompt_md: string;
	reveal_md: string;
	portfolio_prompt_md: string;
	clue_md?: string;
	visual_id?: string;
};

export type Level4Mcq = Level4Base & {
	kind: 'mcq';
	answer: AnswerChoice;
	options: McqOption[];
};

export type Level4Short = Level4Base & {
	kind: 'short_answer';
	answer: AnswerNumber | AnswerMultiChoice | AnswerText | AnswerExpression | AnswerSet;
	options?: McqOption[];
	feedback: { correct: Feedback; incorrect: Feedback };
	support_md?: string;
};

export type Level4TrueFalsePair = Level4Base & {
	kind: 'true_false_pair';
	assertions: Assertion[];
	answer: AnswerBooleanPair;
	feedback: { correct: Feedback; incorrect: Feedback };
	support_md?: string;
};

export type Level4Proof = Level4Base & {
	kind: 'proof';
	answer: AnswerProof;
	feedback: { correct: Feedback; incorrect: Feedback };
	support_md?: string;
};

export type Level4 = Level4Mcq | Level4Short | Level4TrueFalsePair | Level4Proof;

export type Level = Level0 | Level1 | Level2 | Level3Mcq | Level3Short | Level4;

export type LeanVerification = {
	system: string;
	status: 'checked' | 'partial';
	toolchain: string;
	mathlib: string;
	theorem: string;
	theorem_file: string;
	statement_md: string;
	axioms: string[];
	scope_md: string;
	checked_at: string;
};

export type RelatedQuestionOption = {
	id: string;
	text_md: string;
};

export type RelatedQuestion = {
	id: string;
	concept_md: string;
	prompt_md: string;
	/** Defaults to `mcq` when omitted, so the existing bank keeps working. */
	kind?: 'mcq' | 'true_false' | 'short_answer' | 'multi_choice';
	options?: RelatedQuestionOption[];
	answer: AnswerChoice | AnswerBoolean | AnswerNumber | AnswerMultiChoice | AnswerText | AnswerExpression | AnswerSet;
	explanation_md: string;
	source_md: string;
	visual_id?: string;
	lean_theorem?: string;
	lean_statement_md?: string;
};

export type AngleGuidance = {
	nudge_md: string;
	structure_md: string;
	example_md: string;
};

/**
 * The one small move that completes an angle after guidance. It is deliberately
 * smaller than a full practice question: the learner has already done the
 * thinking, and this is the last visible step.
 */
export type AngleFinish = {
	prompt_md: string;
	kind: 'mcq' | 'short_answer';
	options?: RelatedQuestionOption[];
	answer: AnswerChoice | AnswerBoolean | AnswerNumber | AnswerMultiChoice | AnswerText | AnswerExpression | AnswerSet;
	explanation_md: string;
};

/**
 * A conceptual detour around one Masterstroke. Exactly three problems sit inside
 * an angle, and the finish is the single remaining move shown after guidance.
 */
export type Angle = {
	id: string;
	label_md: string;
	why_md: string;
	source_md: string;
	guidance: AngleGuidance;
	finish: AngleFinish;
	question_ids: string[];
};

/** A practice question before an answer has been checked. */
export type PublicPracticeQuestion = {
	id: string;
	concept_md: string;
	source_md: string;
	prompt_md: string;
	kind: 'mcq' | 'true_false' | 'short_answer' | 'multi_choice';
	input: AnswerInput;
	options?: RelatedQuestionOption[];
	visual_id?: string;
};

export type PublicAngleFinish = {
	prompt_md: string;
	kind: 'mcq' | 'short_answer';
	input: 'numeric' | 'choice' | 'boolean' | 'multi_choice' | 'text';
	options?: RelatedQuestionOption[];
};

export type PublicAngle = {
	id: string;
	label_md: string;
	why_md: string;
	source_md: string;
	guidance: AngleGuidance;
	finish: PublicAngleFinish;
	index: number;
	count: number;
};

/** Three problems chosen from the same angle of the same problem. */
export type PublicPracticeSet = {
	concept_md: string;
	source_md: string;
	questions: PublicPracticeQuestion[];
	angle?: PublicAngle;
};

export type PracticeCheckResult = {
	questionId: string;
	isCorrect: boolean;
	answer: AnswerPayload;
	explanation_md: string;
	concept_md: string;
	source_md: string;
	lean_theorem?: string;
	lean_statement_md?: string;
};

export type VerifiedPractice = {
	verification?: LeanVerification;
	angles: Angle[];
	questions: RelatedQuestion[];
};

export type AngleFinishResult = {
	isCorrect: boolean;
	answer: AnswerPayload;
	explanation_md: string;
	summary: {
		status: 'guided' | 'complete';
		hints_used: number;
		independent_correct: number;
		guided_correct: number;
		finish_correct: boolean;
	};
};

export type PaperFormat =
	| 'short_answer'
	| 'true_false'
	| 'multi_select'
	| 'proof';

export type ProblemMeta = {
	exam: string;
	year: number | null;
	number: number | null;
	topic: string;
	source_type: 'nbhm' | 'independent' | 'placeholder';
	is_real_past_paper: boolean;
	source_attribution: string;
	difficulty: 'warmup' | 'core' | 'stretch';
	/** The format printed in the original paper, when this is an archive item. */
	paper_format?: PaperFormat;
	part?: string;
	section?: string;
	official_answer_md?: string;
	answer_variants?: string[];
	verification?: LeanVerification;
};

/**
 * The concept-specific follow-up set shown when a learner misses a level.
 * It points at one of the curated angles, so the three problems stay in the
 * same bank as the post-reveal practice path.
 */
export type NextStage = {
	angle_id: string;
};

export type Problem = {
	schema_version: 1;
	id: string;
	meta: ProblemMeta;
	card: { title: string; blurb_md: string; icon?: string };
	levels: Level[];
	related_questions?: RelatedQuestion[];
	angles?: Angle[];
	next_stage?: NextStage;
};

/* ------------------------------------------------------------------ */
/* Public shapes: everything the client may see before an attempt.     */
/* Answers, option feedback, support, provenance and reveals stay on   */
/* the server until /api/attempts has graded a response.               */
/* ------------------------------------------------------------------ */

export type PublicBridgeOption = {
	id: string;
	label_md: string;
	payload: BridgePayload;
};

export type PublicMcqOption = {
	id: string;
	text_md: string;
};

export type PublicLevel0 = {
	level: 0;
	kind: 'choice_bridge';
	label: string;
	graded: false;
	thread_md: string;
	prompt_md: string;
	options: PublicBridgeOption[];
	visual_id?: string;
};

export type PublicLevel1 = {
	level: 1;
	kind: 'true_false';
	label: string;
	graded: true;
	thread_md: string;
	prompt_md: string;
	concept_md?: string;
	source_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite?: PublicPrerequisite;
};

export type PublicLevel2 = {
	level: 2;
	kind: 'mcq';
	label: string;
	graded: true;
	thread_md: string;
	prompt_md: string;
	options: PublicMcqOption[];
	concept_md?: string;
	source_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite?: PublicPrerequisite;
};

export type PublicLevel3Mcq = {
	level: 3;
	kind: 'mcq';
	label: string;
	graded: true;
	thread_md: string;
	prompt_md: string;
	options: PublicMcqOption[];
	concept_md?: string;
	source_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite?: PublicPrerequisite;
};

export type PublicLevel3Short = {
	level: 3;
	kind: 'short_answer';
	label: string;
	graded: true;
	thread_md: string;
	prompt_md: string;
	concept_md?: string;
	source_md?: string;
	clue_md?: string;
	visual_id?: string;
	prerequisite?: PublicPrerequisite;
};

type PublicLevel4Base = {
	level: 4;
	label: string;
	graded: true;
	masterstroke: true;
	thread_md: string;
	prompt_md: string;
	clue_md?: string;
	visual_id?: string;
};

export type PublicLevel4Mcq = PublicLevel4Base & {
	kind: 'mcq';
	options: PublicMcqOption[];
};

export type PublicLevel4Short = PublicLevel4Base & {
	kind: 'short_answer';
	input: 'numeric' | 'text' | 'multi_choice';
	options?: PublicMcqOption[];
};

export type PublicLevel4TrueFalsePair = PublicLevel4Base & {
	kind: 'true_false_pair';
	assertions: Assertion[];
};

export type PublicLevel4Proof = PublicLevel4Base & {
	kind: 'proof';
	proof: { max_bytes: number; accepts: string[] };
};

export type PublicLevel4 =
	| PublicLevel4Mcq
	| PublicLevel4Short
	| PublicLevel4TrueFalsePair
	| PublicLevel4Proof;

export type PublicLevel =
	| PublicLevel0
	| PublicLevel1
	| PublicLevel2
	| PublicLevel3Mcq
	| PublicLevel3Short
	| PublicLevel4;

export type PublicProblem = {
	id: string;
	card: { title: string; blurb_md: string; icon?: string };
	meta: {
		topic: string;
		difficulty: string;
		badge: Badge;
		/** Only the status is public; the theorem name and scope stay behind the reveal. */
		leanVerification?: 'checked' | 'partial';
	};
	levels: PublicLevel[];
	progress: LevelProgress[];
};

export type ProgressStatus = 'locked' | 'available' | 'cleared';

export type LevelProgress = {
	level: number;
	status: ProgressStatus;
	attempts_count: number;
};

export type ProblemWithProgress = Problem & { progress: LevelProgress[] };

export type ProblemSummary = {
	id: string;
	title: string;
	blurb_md: string;
	topic: string;
	difficulty: string;
	badge: Badge;
	icon?: string;
	level_count: number;
	cleared_count: number;
	masterstrokes: number;
	sparks: number;
};

export type PaperQuestionKind = 'mcq' | 'short_answer' | 'true_false_pair' | 'proof';

export type PaperOption = {
	id: string;
	text_md: string;
};

/** The answer-input surface shared by paper tests and custom timed runs. */
export type AnswerQuestion = {
	kind: PaperQuestionKind | 'true_false';
	input: AnswerInput;
	options?: PaperOption[];
	assertions?: Assertion[];
};

/** The official Masterstroke, shaped for the paper player without its answer. */
export type PublicPaperQuestion = {
	number: number;
	problemId: string;
	title: string;
	topic: string;
	part: string;
	section: string;
	sectionId: string;
	prompt_md: string;
	kind: PaperQuestionKind;
	input: AnswerInput;
	options?: PaperOption[];
	assertions?: Assertion[];
};

export type PaperIndexQuestion = PublicPaperQuestion & {
	level_count: number;
	cleared_count: number;
	cleared: boolean;
	attempted: boolean;
};

export type PaperResponseValue =
	| boolean
	| number
	| string
	| (boolean | null)[]
	| string[]
	| null;

export type PaperResponse = {
	optionId?: string;
	value?: PaperResponseValue;
};

export type PaperAnswerMap = Record<string, PaperResponse>;

export type PaperSession = {
	id: string;
	paperId: string;
	status: 'active' | 'submitted';
	startedAt: string;
	expiresAt: string;
	remainingSeconds: number;
	answers: PaperAnswerMap;
	questions: PublicPaperQuestion[];
};

export type PaperAssertionResult = {
	index: number;
	response: boolean | null;
	correct: boolean;
	marks: number;
};

export type PaperReviewItem = {
	number: number;
	problemId: string;
	title: string;
	topic: string;
	sectionId: string;
	part: string;
	section: string;
	prompt_md: string;
	kind: PaperQuestionKind;
	options?: PaperOption[];
	assertions?: Assertion[];
	response: PaperResponse | null;
	isCorrect: boolean;
	marks: number;
	maxMarks: number;
	officialAnswerMd: string;
	correctAnswer: AnswerPayload;
	explanationMd: string;
	assertionResults?: PaperAssertionResult[];
};

export type PaperSectionScore = {
	id: string;
	label: string;
	part: string;
	section: string;
	correct: number;
	attempted: number;
	total: number;
	marks: number;
	maxMarks: number;
};

export type PaperResult = {
	sessionId: string;
	paperId: string;
	submittedAt: string;
	timeUsedSeconds: number;
	sections: PaperSectionScore[];
	mScore: number;
	dScore: number;
	maxMScore: number;
	maxDScore: number;
	attempted: number;
	total: number;
	review: PaperReviewItem[];
};

export type PaperAttemptSummary = {
	id: string;
	startedAt: string;
	submittedAt: string | null;
	status: string;
	mScore: number | null;
	dScore: number | null;
};

/** One graded item in a custom timed run: a warmup level or the Masterstroke. */
export type PracticeRunQuestion = {
	itemId: string;
	problemId: string;
	level: 1 | 2 | 3 | 4;
	levelLabel: string;
	number: number;
	year: number;
	title: string;
	topic: string;
	prompt_md: string;
	kind: PaperQuestionKind | 'true_false';
	input: AnswerInput;
	options?: PaperOption[];
	assertions?: Assertion[];
};

export type PracticeRunSession = {
	id: string;
	setId: string;
	setTitle: string;
	status: 'active' | 'submitted';
	includeWarmups: boolean;
	durationMinutes: number;
	startedAt: string;
	expiresAt: string;
	remainingSeconds: number;
	answers: PaperAnswerMap;
	questions: PracticeRunQuestion[];
};

export type ActivePracticeRun = {
	id: string;
	includeWarmups: boolean;
	durationMinutes: number;
	remainingSeconds: number;
	expired: boolean;
};

export type PracticeRunLevelScore = {
	level: 1 | 2 | 3 | 4;
	label: string;
	correct: number;
	attempted: number;
	total: number;
};

export type PracticeRunTopicScore = {
	topic: string;
	subject: string;
	subtopic: string;
	correct: number;
	attempted: number;
	total: number;
};

export type PracticeRunReviewItem = PracticeRunQuestion & {
	response: PaperResponse | null;
	isCorrect: boolean;
	autoGraded: boolean;
	correctAnswer: AnswerPayload;
	explanationMd: string;
	conceptMd?: string;
	sourceMd?: string;
};

export type PracticeRunResult = {
	runId: string;
	setId: string;
	setTitle: string;
	includeWarmups: boolean;
	submittedAt: string;
	timeUsedSeconds: number;
	durationMinutes: number;
	correct: number;
	attempted: number;
	total: number;
	byLevel: PracticeRunLevelScore[];
	byTopic: PracticeRunTopicScore[];
	review: PracticeRunReviewItem[];
};

export type NextScene = {
	id: string;
	title: string;
	topic: string;
	badge: Badge;
};

export type ResponseValue = boolean | number | string | boolean[] | string[];

export type AttemptResponse = {
	optionId?: string;
	value?: ResponseValue;
	proofId?: string;
	proofSelfChecked?: boolean;
};

export type PracticeResponse = {
	optionId?: string;
	value?: ResponseValue;
};

export type GradeResult = {
	isCorrect: boolean;
	feedback: Feedback;
	supportMd?: string;
	revealMd?: string;
	portfolioPromptMd?: string;
	shortcut?: boolean;
};

export type Remedy = {
	level: number;
	label: string;
	reason: string;
};

export type Revelation = {
	eyebrow: string;
	headline_md: string;
	body_md: string;
	provenance_md: string;
	source_url?: string;
};

export type ProblemReveal = {
	revelation: Revelation;
	promptMd: string;
	portfolioPromptMd: string;
	practice: VerifiedPractice | null;
	nextScene: NextScene | null;
};

export type AttemptResult = GradeResult & {
	levelId: string;
	level: number;
	problemId: string;
	cleared: boolean;
	nextLevel: number | null;
	progress: LevelProgress[];
	remedy?: Remedy;
	revelation?: Revelation;
	practice?: VerifiedPractice;
	practiceSet?: PublicPracticeSet;
	nextScene?: NextScene;
};

export type PlanItem = {
	problemId: string;
	title: string;
	topic: string;
	level: number;
	levelLabel: string;
	reason: string;
};

export type PlanResponse = {
	mood: Mood;
	items: PlanItem[];
};

export type Mood = 'high' | 'moderate' | 'chill';

export type PortfolioEntry = {
	problemId: string;
	title: string;
	topic: string;
	badge: Badge;
	reflection: string;
	createdAt: string;
};

export type ProofSubmission = {
	id: string;
	levelId: string;
	problemId: string;
	originalName: string;
	mime: string;
	bytes: number;
	sha256: string;
	learnerNote: string;
	status: 'submitted' | 'self_checked';
	createdAt: string;
	reviewedAt: string | null;
};

export type ProofUploadResponse = {
	proof: ProofSubmission;
	review: {
		rubric_md: string;
		key_md: string;
		lean_theorem?: string;
		lean_statement_md?: string;
	};
};
