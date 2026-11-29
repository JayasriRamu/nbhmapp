import { describe, expect, it } from 'vitest';
import { rankFor, sparksForLevel, totalSparks } from '../src/lib/rewards';
import type { LevelProgress } from '../src/lib/types';

describe('reward sparks', () => {
	it('gives different weights to the door, warmups and masterstroke', () => {
		expect(sparksForLevel(0)).toBe(10);
		expect(sparksForLevel(1)).toBe(20);
		expect(sparksForLevel(2)).toBe(20);
		expect(sparksForLevel(3)).toBe(20);
		expect(sparksForLevel(4)).toBe(40);
	});

	it('counts only cleared levels', () => {
		const progress: LevelProgress[] = [
			{ level: 0, status: 'cleared', attempts_count: 1 },
			{ level: 1, status: 'cleared', attempts_count: 2 },
			{ level: 2, status: 'available', attempts_count: 1 },
			{ level: 3, status: 'locked', attempts_count: 0 },
			{ level: 4, status: 'locked', attempts_count: 0 }
		];

		expect(totalSparks(progress)).toBe(30);
	});

	it('moves ranks without ever taking sparks away', () => {
		expect(rankFor(0).label).toBe('First light');
		expect(rankFor(59).label).toBe('First light');
		expect(rankFor(60).label).toBe('Problem opener');
		expect(rankFor(180).label).toBe('Cartographer');
		expect(rankFor(360).label).toBe('Reveal keeper');
		expect(rankFor(600).label).toBe('Quiet summit');
	});
});
