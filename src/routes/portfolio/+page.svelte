<script lang="ts">
	import ReflectionCard from '#lib/components/ReflectionCard.svelte';
	import type { PortfolioEntry } from '#lib/types';

	let { data }: { data: { entries: PortfolioEntry[] } } = $props();
</script>

<svelte:head>
	<title>Gallery — The Quiet Ladder</title>
</svelte:head>

<section class="max-w-2xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Masterstroke gallery</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">Proof that you climbed.</h1>
	<p class="mt-3 text-sm leading-relaxed text-ink-soft">
		Every final problem you clear lands here with a place for your own reflection. The note is the
		part that makes the idea yours.
	</p>
</section>

<section class="mt-8 grid gap-4">
	{#each data.entries as entry (entry.problemId)}
		<ReflectionCard {entry} />
	{:else}
		<div class="rounded-2xl border border-sand bg-card/70 p-6 text-sm leading-relaxed text-ink-soft shadow-sm">
			Nothing here yet. Clear Level 4 of a problem and it will appear — no rush.
		</div>
	{/each}
</section>
