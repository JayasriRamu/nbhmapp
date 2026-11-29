<script lang="ts">
	import type { LevelProgress } from '#lib/types';

	let {
		levels,
		progress,
		current,
		onselect
	}: {
		levels: Array<{ level: number; label: string }>;
		progress: LevelProgress[];
		current: number;
		onselect?: (level: number) => void;
	} = $props();

	function statusOf(level: number): LevelProgress['status'] {
		return progress.find((entry) => entry.level === level)?.status ?? 'locked';
	}

	const glyphs: Record<LevelProgress['status'], string> = {
		cleared: '✓',
		available: '●',
		locked: '○'
	};

	const door = $derived(levels.find((level) => level.level === 0));
	const warmups = $derived(levels.filter((level) => level.level >= 1 && level.level <= 3));
	const finale = $derived(levels.find((level) => level.level === 4));
</script>

{#snippet node(level: { level: number; label: string }, isFinal: boolean)}
	{@const status = statusOf(level.level)}
	{@const isCurrent = level.level === current}
	{@const clickable = status !== 'locked' && onselect !== undefined}
	<button
		type="button"
		disabled={!clickable}
		aria-current={isCurrent ? 'step' : undefined}
		onclick={() => clickable && onselect?.(level.level)}
		class="relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition {isCurrent
			? 'bg-teal-soft/60 text-ink'
			: status === 'locked'
				? 'text-ink-faint'
				: 'text-ink-soft hover:bg-paper-deep'}"
	>
		<span
			class="grid size-5 shrink-0 place-items-center rounded-full border text-[0.6rem] {status ===
			'cleared'
				? 'border-teal bg-teal text-paper'
				: status === 'available'
					? 'border-amber text-amber-ink'
					: 'border-sand-deep text-ink-faint'}"
			aria-hidden="true"
		>
			{glyphs[status]}
		</span>
		<span class="min-w-0">
			<span class="block text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
				{isFinal
					? status === 'cleared'
						? 'The reveal · click to view'
						: 'Final problem'
					: `Level ${level.level}`}
			</span>
			<span class="block truncate text-sm">{level.label}</span>
		</span>
	</button>
{/snippet}

<section class="rounded-2xl border border-sand bg-card/65 p-4 shadow-sm" aria-label="Problem ladder">
	<div class="flex items-center justify-between gap-2">
		<p class="text-[0.68rem] uppercase tracking-[0.18em] text-ink-faint">The ladder</p>
		<span class="rounded-full bg-sand/60 px-2 py-0.5 text-[0.58rem] uppercase tracking-[0.12em] text-ink-soft">
			Branches
		</span>
	</div>
	<p class="mt-2 text-xs leading-relaxed text-ink-faint">
		Any warmup branch can open first. Clear all three to unlock the final problem, or take the Door
		shortcut.
	</p>

	<div class="mt-4 space-y-1">
		{#if door}
			{@render node(door, false)}
		{/if}

		<div class="ml-3 space-y-1 border-l border-sand-deep/70 pl-2.5">
			{#each warmups as level (level.level)}
				{@render node(level, false)}
			{/each}
		</div>

		{#if finale}
			<div class="mt-2 border-t border-sand pt-2">
				{@render node(finale, true)}
				{#if statusOf(finale.level) === 'locked'}
					<p class="mt-1 pl-8 text-[0.65rem] leading-relaxed text-ink-faint">
						Opens when all three branches are cleared.
					</p>
				{:else if statusOf(finale.level) === 'cleared'}
					<p class="mt-1 pl-8 text-[0.65rem] leading-relaxed text-teal">
						The reveal has opened.
					</p>
				{:else}
					<p class="mt-1 pl-8 text-[0.65rem] leading-relaxed text-amber-ink">
						The final problem is open.
					</p>
				{/if}
			</div>
		{/if}
	</div>
</section>
