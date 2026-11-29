export type PaperSectionFormat = 'short_answer' | 'true_false';

export type PaperSectionDefinition = {
	id: string;
	label: string;
	shortLabel: string;
	part: string;
	section: string;
	from: number;
	to: number;
	format: PaperSectionFormat;
	marksCorrect: number;
	marksIncorrect: number;
	maxMarks: number;
};

export type PaperDefinition = {
	id: string;
	exam: string;
	year: number;
	title: string;
	shortTitle: string;
	date: string;
	dateIso: string;
	durationMinutes: number;
	totalQuestions: number;
	description: string;
	sections: PaperSectionDefinition[];
	maxMScore: number;
	maxDScore: number;
};

export type PaperQuestionLink = {
	number: number;
	problemId: string;
	title: string;
	topic: string;
	cleared: boolean;
	attempted: boolean;
};

/** Compact navigation passed into practice questions so the learner can jump around the paper. */
export type PaperPracticeNavigation = {
	id: string;
	shortTitle: string;
	currentNumber: number | null;
	total: number;
	questions: PaperQuestionLink[];
	previous: PaperQuestionLink | null;
	next: PaperQuestionLink | null;
};

/**
 * Paper metadata lives here so every route agrees about the official shape.
 * A future year only needs one more entry; archive questions are joined by
 * exam, year, and question number.
 */
export const PAPER_DEFINITIONS: PaperDefinition[] = [
	{
		id: 'nbhm-2025',
		exam: 'NBHM',
		year: 2025,
		title: "Combined Master's & Doctoral Scholarship Written Test",
		shortTitle: 'NBHM 2025',
		date: '25 January 2025',
		dateIso: '2025-01-25',
		durationMinutes: 180,
		totalQuestions: 40,
		description:
			'The complete 40-question paper, with the original three-hour window and the official section marking.',
		maxMScore: 160,
		maxDScore: 190,
		sections: [
			{
				id: 'm1',
				label: 'Part M · Section 1',
				shortLabel: 'M1',
				part: 'Part M',
				section: 'Section 1',
				from: 1,
				to: 20,
				format: 'short_answer',
				marksCorrect: 4,
				marksIncorrect: 0,
				maxMarks: 80
			},
			{
				id: 'm2',
				label: 'Part M · Section 2',
				shortLabel: 'M2',
				part: 'Part M',
				section: 'Section 2',
				from: 21,
				to: 25,
				format: 'true_false',
				marksCorrect: 2,
				marksIncorrect: -2,
				maxMarks: 20
			},
			{
				id: 'd1',
				label: 'Part D · Section 1',
				shortLabel: 'D1',
				part: 'Part D',
				section: 'Section 1',
				from: 26,
				to: 35,
				format: 'short_answer',
				marksCorrect: 4,
				marksIncorrect: 0,
				maxMarks: 40
			},
			{
				id: 'd2',
				label: 'Part D · Section 2',
				shortLabel: 'D2',
				part: 'Part D',
				section: 'Section 2',
				from: 36,
				to: 40,
				format: 'true_false',
				marksCorrect: 2,
				marksIncorrect: -2,
				maxMarks: 20
			}
		]
	},
	{
		id: 'nbhm-2026',
		exam: 'NBHM',
		year: 2026,
		title: "Combined Master's & Doctoral Scholarship Written Test",
		shortTitle: 'NBHM 2026',
		date: '24 January 2026',
		dateIso: '2026-01-24',
		durationMinutes: 180,
		totalQuestions: 40,
		description:
			'The complete 2026 40-question paper, with the original three-hour window and the official section marking.',
		maxMScore: 160,
		maxDScore: 190,
		sections: [
			{
				id: 'm1',
				label: 'Part M · Section 1',
				shortLabel: 'M1',
				part: 'Part M',
				section: 'Section 1',
				from: 1,
				to: 20,
				format: 'short_answer',
				marksCorrect: 4,
				marksIncorrect: 0,
				maxMarks: 80
			},
			{
				id: 'm2',
				label: 'Part M · Section 2',
				shortLabel: 'M2',
				part: 'Part M',
				section: 'Section 2',
				from: 21,
				to: 25,
				format: 'true_false',
				marksCorrect: 2,
				marksIncorrect: -2,
				maxMarks: 20
			},
			{
				id: 'd1',
				label: 'Part D · Section 1',
				shortLabel: 'D1',
				part: 'Part D',
				section: 'Section 1',
				from: 26,
				to: 35,
				format: 'short_answer',
				marksCorrect: 4,
				marksIncorrect: 0,
				maxMarks: 40
			},
			{
				id: 'd2',
				label: 'Part D · Section 2',
				shortLabel: 'D2',
				part: 'Part D',
				section: 'Section 2',
				from: 36,
				to: 40,
				format: 'true_false',
				marksCorrect: 2,
				marksIncorrect: -2,
				maxMarks: 20
			}
		]
	},
	{
		id: 'nbhm-2024',
		exam: 'NBHM',
		year: 2024,
		title: "Combined Master's & Doctoral Scholarship Written Test",
		shortTitle: 'NBHM 2024',
		date: '20 January 2024',
		dateIso: '2024-01-20',
		durationMinutes: 180,
		totalQuestions: 40,
		description:
			'The complete 2024 40-question paper, with the original three-hour window and the official section marking.',
		maxMScore: 160,
		maxDScore: 190,
		sections: [
			{
				id: 'm1',
				label: 'Part M · Section 1',
				shortLabel: 'M1',
				part: 'Part M',
				section: 'Section 1',
				from: 1,
				to: 20,
				format: 'short_answer',
				marksCorrect: 4,
				marksIncorrect: 0,
				maxMarks: 80
			},
			{
				id: 'm2',
				label: 'Part M · Section 2',
				shortLabel: 'M2',
				part: 'Part M',
				section: 'Section 2',
				from: 21,
				to: 25,
				format: 'true_false',
				marksCorrect: 2,
				marksIncorrect: -2,
				maxMarks: 20
			},
			{
				id: 'd1',
				label: 'Part D · Section 1',
				shortLabel: 'D1',
				part: 'Part D',
				section: 'Section 1',
				from: 26,
				to: 35,
				format: 'short_answer',
				marksCorrect: 4,
				marksIncorrect: 0,
				maxMarks: 40
			},
			{
				id: 'd2',
				label: 'Part D · Section 2',
				shortLabel: 'D2',
				part: 'Part D',
				section: 'Section 2',
				from: 36,
				to: 40,
				format: 'true_false',
				marksCorrect: 2,
				marksIncorrect: -2,
				maxMarks: 20
			}
		]
	},
	{
		id: 'nbhm-2023',
		exam: 'NBHM',
		year: 2023,
		title: "Combined Master's & Doctoral Scholarship Written Test",
		shortTitle: 'NBHM 2023',
		date: '29 April 2023',
		dateIso: '2023-04-29',
		durationMinutes: 180,
		totalQuestions: 40,
		description:
			'The complete 2023 40-question paper, with the original three-hour window and the official section marking.',
		maxMScore: 160,
		maxDScore: 190,
		sections: [
			{
				id: 'm1',
				label: 'Part M · Section 1',
				shortLabel: 'M1',
				part: 'Part M',
				section: 'Section 1',
				from: 1,
				to: 20,
				format: 'short_answer',
				marksCorrect: 4,
				marksIncorrect: 0,
				maxMarks: 80
			},
			{
				id: 'm2',
				label: 'Part M · Section 2',
				shortLabel: 'M2',
				part: 'Part M',
				section: 'Section 2',
				from: 21,
				to: 25,
				format: 'true_false',
				marksCorrect: 2,
				marksIncorrect: -2,
				maxMarks: 20
			},
			{
				id: 'd1',
				label: 'Part D · Section 1',
				shortLabel: 'D1',
				part: 'Part D',
				section: 'Section 1',
				from: 26,
				to: 35,
				format: 'short_answer',
				marksCorrect: 4,
				marksIncorrect: 0,
				maxMarks: 40
			},
			{
				id: 'd2',
				label: 'Part D · Section 2',
				shortLabel: 'D2',
				part: 'Part D',
				section: 'Section 2',
				from: 36,
				to: 40,
				format: 'true_false',
				marksCorrect: 2,
				marksIncorrect: -2,
				maxMarks: 20
			}
		]
	}
];

export function getPaperDefinition(paperId: string): PaperDefinition | undefined {
	return PAPER_DEFINITIONS.find((paper) => paper.id === paperId);
}

export function paperSectionForNumber(
	paper: PaperDefinition,
	number: number
): PaperSectionDefinition | undefined {
	return paper.sections.find((section) => number >= section.from && number <= section.to);
}

export function paperSectionById(
	paper: PaperDefinition,
	sectionId: string
): PaperSectionDefinition | undefined {
	return paper.sections.find((section) => section.id === sectionId);
}

export function paperQuestionNumbers(paper: PaperDefinition): number[] {
	return paper.sections.flatMap((section) =>
		Array.from({ length: section.to - section.from + 1 }, (_, index) => section.from + index)
	);
}

export function computePaperScores(
	paper: PaperDefinition,
	marksBySection: Record<string, number>
): { mScore: number; dScore: number } {
	const m1 = marksBySection.m1 ?? 0;
	const m2 = marksBySection.m2 ?? 0;
	const d1 = marksBySection.d1 ?? 0;
	const d2 = marksBySection.d2 ?? 0;
	return {
		mScore: m1 + m2 + d1 + d2,
		dScore: m1 + m2 + 1.5 * (d1 + d2)
	};
}
