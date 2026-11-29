<script lang="ts">
	import VerifiedPractice from '#lib/components/VerifiedPractice.svelte';
	import { topicLabel } from '#lib/topic';
	import type { VerifiedPractice as VerifiedPracticeData } from '#lib/types';

	let {
		data
	}: {
		data: {
			problem: { id: string; title: string; topic: string; badge: 'archive' | 'rehearsal' };
			practice: VerifiedPracticeData;
		};
	} = $props();
</script>

<svelte:head>
	<title>{data.problem.title} — Book-anchored practice</title>
</svelte:head>

<div class="mx-auto max-w-3xl">
	<a
		href={`/problem/${data.problem.id}/branches`}
		class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
	>
		← Back to the crossroads
	</a>

	<header class="mt-4">
		<div class="flex flex-wrap items-center gap-2">
			<span
				class="inline-flex items-center justify-center rounded-full bg-amber-soft/60 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink"
			>
				After the reveal
			</span>
			<span
				class="inline-flex items-center justify-center rounded-full bg-sand/70 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-soft"
			>
				{topicLabel(data.problem.topic)}
			</span>
			<span
				class="inline-flex items-center justify-center rounded-full border border-sand-deep px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint"
			>
				{data.problem.badge === 'archive' ? 'Archive' : 'Rehearsal'}
			</span>
		</div>
		<h1 class="mt-3 font-serif text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
			{data.practice.verification ? 'Practice with the proof in view.' : 'Practice the idea again.'}
		</h1>
		<p class="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
			{data.problem.title} is solved. These related questions stay close to the same books and
			ideas. {data.practice.verification
				? 'The Lean check is shown beside each answer.'
				: 'They are written for practice, not reproduced from a past paper.'}
		</p>
	</header>

	<VerifiedPractice practice={data.practice} />
</div>
