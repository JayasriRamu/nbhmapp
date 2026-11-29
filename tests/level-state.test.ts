import { describe, expect, it } from 'vitest';
import {
	initialLevel,
	initialPracticeLevel,
	parseRequestedLevel,
	withPracticeEntry
} from '../src/lib/level-state';
import type { LevelProgress, ProgressStatus } from '../src/lib/types';

const ladder = (statuses: ProgressStatus[]): LevelProgress[] =>
	statuses.map((status, level) => ({ level, status, attempts_count: 0 }));

describe('level selection', () => {
	it('starts a fresh ladder at the bridge', () => {
		expect(initialLevel(ladder(['available', 'locked', 'locked', 'locked', 'locked']), null)).toBe(
			0
		);
	});

	it('does not mistake a missing parameter for level 0', () => {
		expect(initialLevel(ladder(['cleared', 'available', 'locked', 'locked', 'locked']), null)).toBe(
			1
		);
	});

	it('honours an explicit level only when it is open', () => {
		const progress = ladder(['cleared', 'available', 'locked', 'locked', 'locked']);
		expect(initialLevel(progress, '0')).toBe(0);
		expect(initialLevel(progress, '1')).toBe(1);
		expect(initialLevel(progress, '2')).toBe(1);
	});

	it('does not let a URL open the locked finale', () => {
		const progress = ladder(['available', 'locked', 'locked', 'locked', 'locked']);
		expect(initialLevel(progress, '4')).toBe(0);
	});

	it('falls back to progress for out-of-range values', () => {
		const progress = ladder(['cleared', 'cleared', 'available', 'locked', 'locked']);
		expect(parseRequestedLevel('9')).toBeNull();
		expect(parseRequestedLevel('nope')).toBeNull();
		expect(parseRequestedLevel('')).toBeNull();
		expect(initialLevel(progress, '9')).toBe(2);
	});

	it('reopens the masterstroke when everything is cleared', () => {
		expect(initialLevel(ladder(['cleared', 'cleared', 'cleared', 'cleared', 'cleared']), null)).toBe(
			4
		);
	});

	it('opens the warmups for a paper-practice visit without clearing the Door', () => {
		const progress = withPracticeEntry(
			ladder(['available', 'locked', 'locked', 'locked', 'locked'])
		);
		expect(progress.map((entry) => entry.status)).toEqual([
			'available',
			'available',
			'available',
			'available',
			'locked'
		]);
		expect(initialPracticeLevel(progress, null)).toBe(1);
	});

	it('starts paper practice on the first uncleared question', () => {
		const progress = withPracticeEntry(
			ladder(['available', 'locked', 'locked', 'locked', 'locked'])
		);
		expect(initialPracticeLevel(progress, '2')).toBe(2);
		expect(initialPracticeLevel(progress, '4')).toBe(1);
	});

	it('reopens the Masterstroke after the practice ladder is complete', () => {
		expect(
			initialPracticeLevel(ladder(['cleared', 'cleared', 'cleared', 'cleared', 'cleared']), null)
		).toBe(4);
	});
});
