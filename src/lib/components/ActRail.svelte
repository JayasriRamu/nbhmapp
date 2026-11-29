<script lang="ts">
	import { actGlyph } from '#lib/topic';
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
		onselect: (level: number) => void;
	} = $props();

	const shortLabels = ['Door', 'Spark', 'Concept', 'Method', 'Final'];

	function statusOf(level: number): LevelProgress['status'] {
		return progress.find((entry) => entry.level === level)?.status ?? 'locked';
	}
</script>

<nav
	aria-label="Problem phases"
	class="grid grid-cols-5 gap-1.5 rounded-2xl border border-sand bg-card/70 p-1.5 shadow-sm"
>
	{#each levels as level (level.level)}
		{@const status = statusOf(level.level)}
		{@const active = level.level === current}
		{@const clickable = status !== 'locked'}
		{@const label = level.level === 4 && status === 'cleared' ? 'Reveal' : level.label}
		<button
			type="button"
			disabled={!clickable}
			aria-current={active ? 'step' : undefined}
			aria-label={`Level ${level.level} · ${label} — ${status}`}
			title={`Level ${level.level} · ${label}`}
			onclick={() => clickable && onselect(level.level)}
			class="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-center transition {active
				? 'bg-teal-soft/70 text-ink shadow-sm'
				: status === 'locked'
					? 'text-ink-faint'
					: 'text-ink-soft hover:bg-paper/80'}"
		>
			<span
				class="font-serif text-base leading-none {status === 'cleared'
					? 'text-teal'
					: status === 'available'
						? 'text-amber-ink'
						: 'text-ink-faint'}"
				aria-hidden="true"
			>
				{actGlyph(level.level)}
			</span>
			<span class="whitespace-nowrap text-[0.55rem] uppercase leading-none tracking-[0.08em]">
				{level.level} · {level.level === 4 && status === 'cleared'
					? 'Reveal'
					: (shortLabels[level.level] ?? level.label)}
			</span>
			<span
				class="mt-0.5 size-1 rounded-full {status === 'cleared'
					? 'bg-teal'
					: status === 'available'
						? 'bg-amber'
						: 'bg-sand-deep'}"
				aria-hidden="true"
			></span>
		</button>
	{/each}
</nav>
