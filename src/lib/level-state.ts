import type { LevelProgress } from './types';

/** Parse an explicit `?level=` value. Missing or malformed values fall back to progress. */
export function parseRequestedLevel(value: string | null): number | null {
	if (value === null || value.trim() === '') return null;
	const parsed = Number(value);
	return Number.isInteger(parsed) && parsed >= 0 && parsed <= 4 ? parsed : null;
}

/**
 * Choose the level to open when a problem is entered without an explicit target.
 * The first uncleared step wins; a fully cleared ladder reopens the masterstroke.
 * An explicit target is only honoured when that step is already open or cleared.
 */
export function initialLevel(progress: LevelProgress[], requestedParam: string | null): number {
	const requested = parseRequestedLevel(requestedParam);
	if (requested !== null) {
		const entry = progress.find((candidate) => candidate.level === requested);
		if (entry && entry.status !== 'locked') return requested;
	}

	const firstOpen = progress.find((entry) => entry.status !== 'cleared')?.level;
	return firstOpen ?? 4;
}

/**
 * Paper practice is a direct entry into the ladder. The Door stays available
 * on the phase rail, but it should not stand between the learner and the first
 * question. This view opens the three warmups without touching stored progress.
 */
export function withPracticeEntry(progress: LevelProgress[]): LevelProgress[] {
	return progress.map((entry) =>
		entry.level >= 1 && entry.level <= 3 && entry.status === 'locked'
			? { ...entry, status: 'available' as const }
			: entry
	);
}

/**
 * Pick the first question for a paper-practice visit. An explicit level is
 * honoured when the practice view has it open; otherwise the first uncleared
 * warmup wins. A fully cleared ladder reopens the Masterstroke.
 */
export function initialPracticeLevel(
	progress: LevelProgress[],
	requestedParam: string | null
): number {
	const requested = parseRequestedLevel(requestedParam);
	if (requested !== null) {
		const entry = progress.find((candidate) => candidate.level === requested);
		if (entry && entry.status !== 'locked') return requested;
	}

	const firstOpen = progress.find(
		(entry) => entry.level >= 1 && entry.level <= 3 && entry.status !== 'cleared'
	)?.level;
	if (firstOpen !== undefined) return firstOpen;

	return progress.find((entry) => entry.level === 4)?.level ?? 1;
}
