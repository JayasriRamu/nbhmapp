<script lang="ts">
	import type { Feedback } from '#lib/types';
	import Mascot from './Mascot.svelte';
	import MathMd from './MathMd.svelte';

	let {
		feedback,
		isCorrect,
		supportMd
	}: {
		feedback: Feedback;
		isCorrect: boolean;
		supportMd?: string;
	} = $props();
</script>

<section
	class="rounded-2xl border p-5 shadow-sm {isCorrect
		? 'border-teal/40 bg-teal-soft/40'
		: 'border-amber/40 bg-amber-soft/35'}"
	aria-live="polite"
>
	<p class="text-[0.68rem] uppercase tracking-[0.18em] {isCorrect ? 'text-teal' : 'text-amber-ink'}">
		{isCorrect ? 'A clear step' : 'A gentle refinement'}
	</p>

	<div class="mt-2 flex items-start justify-between gap-3">
		<div class="min-w-0 flex-1 font-serif text-lg leading-snug text-ink">
			<MathMd source={feedback.validation} inline />
		</div>
		{#if isCorrect}
			<div class="-mt-2 -mr-1 w-20 shrink-0 sm:w-24">
				<Mascot mood="correct" />
			</div>
		{/if}
	</div>

	{#if feedback.refinement}
		<div class="mt-3 rounded-xl border border-amber/25 bg-paper/70 p-3 text-sm text-ink-soft">
			<MathMd source={feedback.refinement} />
		</div>
	{/if}

	<div class="mt-3 border-l-2 border-teal/50 pl-3 text-sm italic text-ink-soft">
		<MathMd source={feedback.guiding_question} inline />
	</div>

	{#if supportMd}
		<details class="mt-4 text-sm text-ink-soft">
			<summary class="cursor-pointer select-none text-ink-faint">Look at the idea once more</summary>
			<div class="mt-2 leading-relaxed">
				<MathMd source={supportMd} />
			</div>
		</details>
	{/if}
</section>
