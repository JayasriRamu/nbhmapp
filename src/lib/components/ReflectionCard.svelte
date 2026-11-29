<script lang="ts">
	import { untrack } from 'svelte';
	import { topicGlyph, topicLabel } from '#lib/topic';
	import type { PortfolioEntry } from '#lib/types';

	let { entry }: { entry: PortfolioEntry } = $props();

	let value = $state(untrack(() => entry.reflection));
	let status = $state<'idle' | 'saving' | 'saved'>('idle');

	async function save() {
		status = 'saving';
		try {
			const response = await fetch(`/api/portfolio/${entry.problemId}`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ reflection: value })
			});
			status = response.ok ? 'saved' : 'idle';
		} catch {
			status = 'idle';
		}
	}
</script>

<article class="rounded-2xl border border-sand bg-card/85 p-5 shadow-sm">
	<div class="flex flex-wrap items-center gap-2">
		<span class="rounded-full bg-indigo-soft px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-indigo">
			Masterstroke
		</span>
		<span class="rounded-full border border-sand-deep px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
			{entry.badge === 'archive' ? 'From the archive' : 'Rehearsal cut'}
		</span>
		<span class="text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">
			{topicLabel(entry.topic)}
		</span>
	</div>

	<div class="mt-3 flex items-center gap-3">
		<span
			class="grid size-9 shrink-0 place-items-center rounded-full border border-amber/40 bg-amber-soft/30 font-serif text-lg text-amber-ink"
			aria-hidden="true"
		>
			{topicGlyph(entry.topic)}
		</span>
		<h3 class="font-serif text-xl text-ink">{entry.title}</h3>
	</div>

	<label class="mt-4 block text-sm text-ink-soft">
		Your reflection
		<textarea
			bind:value
			rows="3"
			class="mt-2 w-full resize-y rounded-xl border border-sand bg-paper p-3 text-sm text-ink outline-none focus:border-teal"
			placeholder="What clicked? Which warmup unlocked it?"
		></textarea>
	</label>

	<div class="mt-3 flex items-center gap-3">
		<button
			type="button"
			onclick={save}
			disabled={status === 'saving'}
			class="rounded-full bg-teal px-4 py-1.5 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-60"
		>
			{status === 'saving' ? 'Saving…' : 'Save note'}
		</button>
		{#if status === 'saved'}
			<span class="text-sm text-teal">Saved quietly.</span>
		{/if}
	</div>
</article>
