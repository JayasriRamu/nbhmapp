import { describe, expect, it } from 'vitest';
import { nextNbhmExam } from '../src/lib/exam-cycle';

describe('next NBHM exam cycle', () => {
	it('points November at the coming January', () => {
		expect(nextNbhmExam(new Date(2026, 10, 21))).toMatchObject({
			year: 2027,
			label: 'NBHM 2027',
			monthLabel: 'January 2027',
			isExamMonth: false
		});
	});

	it('keeps the current year throughout January', () => {
		expect(nextNbhmExam(new Date(2027, 0, 1))).toMatchObject({
			year: 2027,
			isExamMonth: true
		});
		expect(nextNbhmExam(new Date(2027, 0, 31))).toMatchObject({
			year: 2027,
			isExamMonth: true
		});
	});

	it('moves to the next January once February starts', () => {
		expect(nextNbhmExam(new Date(2027, 1, 1))).toMatchObject({
			year: 2028,
			label: 'NBHM 2028',
			monthLabel: 'January 2028',
			isExamMonth: false
		});
	});

	it('rolls December into the next calendar year', () => {
		expect(nextNbhmExam(new Date(2027, 11, 15))).toMatchObject({
			year: 2028,
			isExamMonth: false
		});
	});
});
