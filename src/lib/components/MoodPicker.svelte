<script lang="ts">
	import type { Mood } from '#lib/types';

	let {
		selected,
		onselect,
		disabled = false
	}: { selected: Mood; onselect: (mood: Mood) => void; disabled?: boolean } = $props();

	const moods: Array<{ id: Mood; glyph: string; title: string; full: string }> = [
		{ id: 'high', glyph: '☀', title: 'High', full: 'High energy' },
		{ id: 'moderate', glyph: '◐', title: 'Focus', full: 'Moderate focus' },
		{ id: 'chill', glyph: '☾', title: 'Chill', full: 'Chill / quick break' }
	];
</script>

<div class="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Choose your energy">
	{#each moods as mood (mood.id)}
		{@const active = selected === mood.id}
		<button
			type="button"
			disabled={disabled}
			aria-pressed={active}
			aria-label={mood.full}
			title={mood.full}
			onclick={() => onselect(mood.id)}
			class="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl border px-2 py-2 text-center transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal disabled:cursor-not-allowed disabled:opacity-60 {active
				? 'border-teal bg-teal text-paper shadow-sm shadow-teal/30'
				: 'border-sand bg-paper/70 text-ink hover:border-amber/60 hover:bg-amber-soft/30'}"
		>
			<span
				class="text-base leading-none {active ? 'text-paper' : 'text-amber-ink'}"
				aria-hidden="true">{mood.glyph}</span
			>
			<span class="text-[0.68rem] font-semibold tracking-wide">{mood.title}</span>
		</button>
	{/each}
</div>
