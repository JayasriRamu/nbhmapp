<script lang="ts">
	import { goto } from '$app/navigation';
	import PaperTabs from '#lib/components/PaperTabs.svelte';
	import type { PaperDefinition } from '#lib/papers';
	import type { ActivePaperSession } from '#lib/server/paper-store';

	let {
		data
	}: {
		data: { paper: PaperDefinition; active: ActivePaperSession | null };
	} = $props();

	let starting = $state(false);
	let trouble = $state('');
	const paper = $derived(data.paper);
	const activeMinutes = $derived(
		data.active ? Math.max(0, Math.ceil(data.active.remainingSeconds / 60)) : 0
	);

	async function begin() {
		if (starting) return;
		starting = true;
		trouble = '';
		try {
			const response = await fetch(`/api/papers/${paper.id}/sessions`, { method: 'POST' });
			if (!response.ok) throw new Error('The test could not be opened just now.');
			const payload = (await response.json()) as { sessionId: string };
			await goto(`/papers/${paper.id}/test/${payload.sessionId}`);
		} catch (err) {
			trouble = (err as Error).message;
		} finally {
			starting = false;
		}
	}
</script>

<svelte:head>
	<title>Real test · {paper.shortTitle} — The Quiet Ladder</title>
</svelte:head>

<a
	href={`/papers/${paper.id}`}
	class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
>
	← {paper.shortTitle}
</a>

<section class="mt-4 max-w-2xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Exam simulation</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">Sit the paper as it was.</h1>
	<p class="mt-3 text-sm leading-relaxed text-ink-soft">
		The timer starts when you enter the test. It keeps running if you leave or refresh, and the
		paper submits itself when the window closes. There are no hints, no warmups, and no feedback
		until the end.
	</p>
</section>

<PaperTabs paperId={paper.id} active="test" />

<section class="mt-4 grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
	<div class="rounded-3xl border border-amber/35 bg-amber-soft/20 p-5 shadow-sm">
		<h2 class="font-serif text-2xl text-ink">Before you begin</h2>
		<ul class="mt-3 space-y-2 text-sm leading-relaxed text-ink-soft">
			<li>• {paper.totalQuestions} official questions, in paper order.</li>
			<li>• {paper.durationMinutes / 60} hours on a server-owned timer.</li>
			<li>• Answers autosave, so a refresh resumes the same attempt.</li>
			<li>• M-Score and D-Score are calculated with the official section rules.</li>
		</ul>

		{#if data.active}
			<div class="mt-4 rounded-xl border border-amber/30 bg-paper/65 p-3 text-sm leading-relaxed text-ink-soft">
				{#if data.active.expired}
					The previous window has closed. Starting now will keep its result and open a fresh
					three-hour attempt.
				{:else}
					A test is already open with about <strong>{activeMinutes} minutes</strong> left.
					Resume it rather than starting the clock again.
				{/if}
			</div>
			<a
				href={`/papers/${paper.id}/test/${data.active.id}`}
				class="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-teal px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
			>
				{data.active.expired ? 'Open the closed attempt' : 'Resume the open attempt'}
			</a>
		{/if}

		{#if !data.active || data.active.expired}
			<button
				type="button"
				onclick={begin}
				disabled={starting}
				class="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-amber px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-amber/20 transition hover:bg-amber/90 disabled:cursor-wait disabled:opacity-60"
			>
				{starting ? 'Opening the paper…' : data.active ? 'Start a fresh test' : 'Begin the three-hour test'}
			</button>
		{:else}
			<p class="mt-3 rounded-xl border border-sand bg-paper/65 p-3 text-xs leading-relaxed text-ink-faint">
				One test at a time. Finish or submit the open attempt before beginning another.
			</p>
		{/if}
		{#if trouble}
			<p class="mt-3 rounded-xl border border-sand bg-paper/70 p-3 text-sm text-ink-soft">{trouble}</p>
		{/if}
	</div>

	<div class="rounded-3xl border border-sand bg-card/75 p-5 shadow-sm">
		<h2 class="font-serif text-2xl text-ink">The four sections</h2>
		<div class="mt-3 grid gap-2">
			{#each paper.sections as section (section.id)}
				<div class="rounded-xl border border-sand bg-paper/60 p-3 text-sm">
					<p class="font-semibold text-ink">{section.label}</p>
					<p class="mt-1 text-xs text-ink-soft">
						Q{section.from}–Q{section.to} · {section.format === 'true_false'
							? 'true / false pairs'
							: 'short answer'}
					</p>
					<p class="mt-1 text-xs text-ink-faint">Maximum {section.maxMarks} marks</p>
				</div>
			{/each}
		</div>
		<p class="mt-3 text-xs leading-relaxed text-ink-faint">
			You can move between questions freely. Your answers are saved as you go.
		</p>
	</div>
</section>
