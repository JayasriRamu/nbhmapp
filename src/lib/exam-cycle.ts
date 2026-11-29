export type ExamCycle = {
	exam: 'NBHM';
	year: number;
	label: string;
	monthLabel: string;
	isExamMonth: boolean;
};

/**
 * NBHM is held in January each year. Once January is over, point preparation
 * at the next January; during January itself, keep the current year in view.
 */
export function nextNbhmExam(now: Date = new Date()): ExamCycle {
	const january = 0;
	const year = now.getMonth() === january ? now.getFullYear() : now.getFullYear() + 1;
	return {
		exam: 'NBHM',
		year,
		label: `NBHM ${year}`,
		monthLabel: `January ${year}`,
		isExamMonth: now.getMonth() === january && now.getFullYear() === year
	};
}
