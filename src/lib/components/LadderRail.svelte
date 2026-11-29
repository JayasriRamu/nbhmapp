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
</script>

<ol class="flex flex-col gap-1.5" aria-label="Quest ladder">
	{#each levels as level (level.level)}
		{@const status = statusOf(level.level)}
		{@const isCurrent = level.level === current}
		{@const clickable = status !== 'locked' && onselect !== undefined}
		<li>
			<button
				type="button"
				disabled={!clickable}
				aria-current={isCurrent ? 'step' : undefined}
				onclick={() => clickable && onselect?.(level.level)}
				class="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition {isCurrent
					? 'bg-teal-soft/60 text-ink'
					: status === 'locked'
						? 'text-ink-faint'
						: 'text-ink-soft hover:bg-paper-deep'}"
			>
				<span
					class="grid size-6 shrink-0 place-items-center rounded-full border text-xs {status ===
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
					<span class="block text-[0.68rem] uppercase tracking-[0.16em] text-ink-faint">
						Level {level.level}
					</span>
					<span class="block truncate text-sm">{level.label}</span>
				</span>
			</button>
		</li>
	{/each}
</ol>
