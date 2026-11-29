import type { LevelProgress } from './types';

/**
 * Small, deterministic rewards. Sparks are derived from cleared progress, so
 * they survive refreshes without another table and never punish a retry.
 */
export const SPARK_VALUES = {
	door: 10,
	warmup: 20,
	masterstroke: 40
} as const;

export function sparksForLevel(level: number): number {
	if (level === 0) return SPARK_VALUES.door;
	if (level === 4) return SPARK_VALUES.masterstroke;
	return SPARK_VALUES.warmup;
}

export function totalSparks(progress: LevelProgress[]): number {
	return progress
		.filter((entry) => entry.status === 'cleared')
		.reduce((sum, entry) => sum + sparksForLevel(entry.level), 0);
}

export type Rank = {
	label: string;
	minimum: number;
	note: string;
};

export const RANKS: Rank[] = [
	{ label: 'First light', minimum: 0, note: 'The first door is still warm.' },
	{ label: 'Problem opener', minimum: 60, note: 'One phase is taking shape.' },
	{ label: 'Cartographer', minimum: 180, note: 'The fog is starting to lift.' },
	{ label: 'Reveal keeper', minimum: 360, note: 'The masterstrokes are gathering.' },
	{ label: 'Quiet summit', minimum: 600, note: 'Almost every problem has a light.' }
];

export function rankFor(sparks: number): Rank {
	let current = RANKS[0];
	for (const rank of RANKS) {
		if (sparks >= rank.minimum) current = rank;
	}
	return current;
}
