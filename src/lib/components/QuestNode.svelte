<script lang="ts">
	import { topicGlyph, topicLabel } from '#lib/topic';
	import type { ProblemSummary } from '#lib/types';

	let { summary }: { summary: ProblemSummary } = $props();

	const fog = $derived(summary.cleared_count === 0);
	const ratio = $derived(
		summary.level_count === 0 ? 0 : Math.round((summary.cleared_count / summary.level_count) * 100)
	);
</script>

<a
	href={`/problem/${summary.id}`}
	class="group flex flex-col rounded-2xl border border-sand bg-card/85 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal/50 hover:bg-teal-soft/20 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal {fog
		? 'opacity-80'
		: ''}"
>
	<div class="flex flex-wrap items-start justify-between gap-3">
		<span class="rounded-full bg-sand/70 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-soft">
			{topicLabel(summary.topic)}
		</span>
		<div class="flex flex-wrap justify-end gap-1.5">
			{#if summary.badge === 'archive'}
				<span class="rounded-full bg-teal px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-paper">
					Archive
				</span>
			{:else}
				<span class="rounded-full border border-sand-deep px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
					Rehearsal
				</span>
			{/if}
			{#if summary.masterstrokes > 0}
				<span class="rounded-full bg-amber px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-paper">
					✦ Masterstroke
				</span>
			{/if}
		</div>
	</div>

	<div class="mt-4 flex items-start gap-3">
		<span
			class="grid size-9 shrink-0 place-items-center rounded-full border border-amber/40 bg-amber-soft/30 font-serif text-lg text-amber-ink"
			aria-hidden="true"
		>
			{summary.icon ?? topicGlyph(summary.topic)}
		</span>
		<h3 class="font-serif text-xl leading-tight text-ink">{summary.title}</h3>
	</div>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">{summary.blurb_md}</p>

	<div class="mt-auto pt-5">
		<div class="flex items-center justify-between text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">
			<span>{summary.cleared_count} / {summary.level_count} cleared</span>
			<span class="text-amber-ink">✦ {summary.sparks}</span>
		</div>
		<div class="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
			<div class="h-full rounded-full bg-teal transition-all" style={`width: ${ratio}%`}></div>
		</div>
	</div>
</a>
