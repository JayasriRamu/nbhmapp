<script lang="ts">
	import { goto } from '$app/navigation';
	import type {
		CustomPracticeSetRecord,
		PracticePoolQuestion
	} from '#lib/practice-pool';
	import { PRACTICE_MIX_MODES, practiceSubjectLabel } from '#lib/practice-pool';
	import { topicLabel } from '#lib/topic';
	import type { ActivePracticeRun } from '#lib/types';

	let {
		data
	}: {
		data: {
			set: CustomPracticeSetRecord;
			questions: PracticePoolQuestion[];
			activeRun: ActivePracticeRun | null;
		};
	} = $props();

	const solvedCount = $derived(data.questions.filter((question) => question.cleared).length);
	const firstOpen = $derived(data.questions.find((question) => !question.cleared) ?? data.questions[0]);
	const progress = $derived(
		data.questions.length === 0 ? 0 : Math.round((solvedCount / data.questions.length) * 100)
	);
	const mixLabel = $derived(
		PRACTICE_MIX_MODES.find((mode) => mode.key === data.set.mixMode)?.label ?? data.set.mixMode
	);
	let deleting = $state(false);
	let trouble = $state('');

	function questionHref(problemId: string): string {
		return `/problem/${problemId}?entry=practice&set=${data.set.id}`;
	}

	async function deleteSet() {
		if (deleting) return;
		deleting = true;
		trouble = '';
		try {
			const response = await fetch(`/api/practice-sets/${data.set.id}`, { method: 'DELETE' });
			if (!response.ok) throw new Error('That set could not be deleted.');
			await goto('/practice/custom');
		} catch (error) {
			trouble = (error as Error).message;
		} finally {
			deleting = false;
		}
	}
</script>

<svelte:head>
	<title>{data.set.title} — The Quiet Ladder</title>
</svelte:head>

<a
	href="/practice/custom"
	class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
>
	← Custom practice
</a>

<section class="mt-4 max-w-3xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Custom practice set</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">{data.set.title}</h1>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">
		{mixLabel} mix · {data.questions.length} questions · saved {data.set.createdAt.slice(0, 10)}
	</p>
	{#if data.activeRun && !data.activeRun.expired}
		<p class="mt-1 text-xs font-semibold text-teal">
			Timed run in progress · {data.activeRun.durationMinutes} minutes
		</p>
	{/if}
	<div class="mt-4 flex flex-wrap items-center gap-2">
		{#if firstOpen}
			<a
				href={questionHref(firstOpen.problemId)}
				class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
			>
				{solvedCount === 0 ? 'Start the set' : 'Resume the set'} →
			</a>
		{/if}
		{#if data.activeRun && !data.activeRun.expired}
			<a
				href={`/practice/runs/${data.activeRun.id}`}
				class="inline-flex min-h-11 items-center justify-center rounded-full border border-teal/45 bg-teal-soft/25 px-5 py-2 text-sm font-semibold text-teal transition hover:bg-teal-soft/40"
			>
				Resume timed run →
			</a>
		{:else}
			<a
				href={`/practice/sets/${data.set.id}/timed`}
				class="inline-flex min-h-11 items-center justify-center rounded-full border border-teal/45 bg-teal-soft/25 px-5 py-2 text-sm font-semibold text-teal transition hover:bg-teal-soft/40"
			>
				Timed run
			</a>
		{/if}
		<a
			href="/practice/custom"
			class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-5 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
		>
			Build another
		</a>
		<button
			type="button"
			onclick={deleteSet}
			disabled={deleting}
			class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand bg-paper px-4 py-2 text-xs font-semibold text-ink-faint transition hover:border-amber/50 hover:text-ink disabled:opacity-50"
		>
			{deleting ? 'Deleting…' : 'Delete set'}
		</button>
	</div>
	{#if trouble}
		<p class="mt-3 rounded-xl border border-sand bg-paper/70 p-3 text-sm text-ink-soft">{trouble}</p>
	{/if}
</section>

<section class="mt-6 rounded-3xl border border-sand bg-card/75 p-4 shadow-sm sm:p-5">
	<div class="flex items-center justify-between gap-2 text-sm">
		<span class="font-semibold text-ink">Progress</span>
		<span class="tabular-nums text-ink-soft">{solvedCount}/{data.questions.length}</span>
	</div>
	<div
		class="mt-2 h-2 overflow-hidden rounded-full bg-sand"
		role="progressbar"
		aria-label="Set progress"
		aria-valuemin="0"
		aria-valuemax="100"
		aria-valuenow={progress}
	>
		<div class="h-full rounded-full bg-teal transition-[width] duration-300" style={`width: ${progress}%`}></div>
	</div>
</section>

<section class="mt-5" aria-labelledby="set-questions-heading">
	<div class="flex flex-wrap items-end justify-between gap-2">
		<h2 id="set-questions-heading" class="font-serif text-2xl text-ink">The set</h2>
		<p class="text-xs text-ink-faint">Each question opens at its ladder.</p>
	</div>

	<div class="mt-3 grid gap-2">
		{#each data.questions as question, index (question.problemId)}
			<a
				href={questionHref(question.problemId)}
				class="flex min-h-11 flex-wrap items-center gap-3 rounded-2xl border border-sand bg-card/70 px-3 py-2.5 text-sm transition hover:border-teal/45 hover:bg-teal-soft/15"
			>
				<span class="grid size-8 shrink-0 place-items-center rounded-full border border-sand-deep bg-paper text-xs font-bold tabular-nums text-ink-soft">
					{index + 1}
				</span>
				<span class="min-w-0 flex-1">
					<span class="block truncate font-semibold text-ink">{question.title}</span>
					<span class="mt-0.5 block text-[0.68rem] text-ink-faint">
						{question.year} · Q{question.number} · {topicLabel(question.topic)}
					</span>
				</span>
				<span
					class="rounded-full px-2.5 py-1 text-[0.62rem] font-semibold {question.cleared
						? 'bg-teal-soft/60 text-teal'
						: question.attempted
							? 'bg-amber-soft/50 text-amber-ink'
							: 'bg-sand/50 text-ink-faint'}"
				>
					{question.cleared ? 'Solved' : question.attempted ? 'In progress' : 'Not started'}
				</span>
			</a>
		{:else}
			<p class="rounded-2xl border border-sand bg-card/70 p-5 text-sm text-ink-soft">
				This set has no questions yet.
			</p>
		{/each}
	</div>
</section>

<section class="mt-6 rounded-2xl border border-sand bg-card/70 p-4 text-xs leading-relaxed text-ink-faint">
	<p>
		Topics in this set:
		{#each [...new Set(data.questions.map((question) => practiceSubjectLabel(question.subject)))] as subject, index (subject)}
			{#if index > 0}<span aria-hidden="true"> · </span>{/if}{subject}
		{/each}
	</p>
</section>
