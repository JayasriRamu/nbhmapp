<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { untrack } from 'svelte';
	import {
		practiceRunModeLabel,
		recommendedPracticeRunDuration
	} from '#lib/practice-run';
	import type { CustomPracticeSetRecord, PracticePoolQuestion } from '#lib/practice-pool';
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

	const problemCount = untrack(() => data.questions.length);
	const recommendedFinal = recommendedPracticeRunDuration(problemCount, false);
	const recommendedWarmups = recommendedPracticeRunDuration(problemCount, true);
	const durationOptions = $derived(
		[...new Set([15, 30, 45, 60, 90, 120, 180, recommendedFinal, recommendedWarmups])].sort(
			(a, b) => a - b
		)
	);
	let includeWarmups = $state(false);
	let durationMinutes = $state(recommendedPracticeRunDuration(problemCount, false));
	let starting = $state(false);
	let discarding = $state(false);
	let trouble = $state('');

	function chooseMode(warmups: boolean) {
		includeWarmups = warmups;
		durationMinutes = recommendedPracticeRunDuration(problemCount, warmups);
	}

	function formatRemaining(value: number): string {
		const minutes = Math.floor(value / 60);
		const seconds = value % 60;
		return `${minutes}:${String(seconds).padStart(2, '0')}`;
	}

	async function startRun() {
		if (starting || problemCount === 0) return;
		starting = true;
		trouble = '';
		try {
			const response = await fetch(`/api/practice-sets/${data.set.id}/runs`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ includeWarmups, durationMinutes })
			});
			if (!response.ok) {
				const message = await response.text();
				throw new Error(message || 'The timed run could not be started.');
			}
			const body = (await response.json()) as { runId: string };
			await goto(`/practice/runs/${body.runId}`);
		} catch (error) {
			trouble = (error as Error).message;
		} finally {
			starting = false;
		}
	}

	async function discardActive() {
		if (!data.activeRun || discarding) return;
		discarding = true;
		trouble = '';
		try {
			const response = await fetch(`/api/practice-runs/${data.activeRun.id}`, {
				method: 'DELETE'
			});
			if (!response.ok) throw new Error('That active run could not be discarded.');
			await invalidateAll();
		} catch (error) {
			trouble = (error as Error).message;
		} finally {
			discarding = false;
		}
	}
</script>

<svelte:head>
	<title>Timed run · {data.set.title} — The Quiet Ladder</title>
</svelte:head>

<a
	href={`/practice/sets/${data.set.id}`}
	class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
>
	← {data.set.title}
</a>

<section class="mt-4 max-w-3xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Custom timed run</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">Choose the shape of the run.</h1>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">
		This is a practice estimate, not an official M-Score or D-Score. The timer is kept on the
		server, so leaving the page does not pause it.
	</p>
</section>

{#if data.activeRun && !data.activeRun.expired}
	<section class="mt-5 rounded-3xl border border-teal/35 bg-teal-soft/20 p-4 shadow-sm sm:p-5">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-teal">Run in progress</p>
		<h2 class="mt-1 font-serif text-2xl text-ink">{practiceRunModeLabel(data.activeRun.includeWarmups)}</h2>
		<p class="mt-1 text-sm text-ink-soft">
			{data.activeRun.durationMinutes} minutes · {formatRemaining(data.activeRun.remainingSeconds)} left
		</p>
		<div class="mt-4 flex flex-wrap gap-2">
			<a
				href={`/practice/runs/${data.activeRun.id}`}
				class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
			>
				Resume timed run →
			</a>
			<button
				type="button"
				onclick={discardActive}
				disabled={discarding}
				class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand bg-paper px-4 py-2 text-xs font-semibold text-ink-faint transition hover:border-amber/50 hover:text-ink disabled:opacity-50"
			>
				{discarding ? 'Discarding…' : 'Discard and start fresh'}
			</button>
		</div>
	</section>
{:else}
	{#if data.activeRun?.expired}
		<p class="mt-4 rounded-xl border border-amber/40 bg-amber-soft/25 p-3 text-sm text-ink-soft">
			The previous run has expired. Starting a new run will submit its saved answers first.
		</p>
	{/if}

	<section class="mt-5 grid gap-3 sm:grid-cols-2" aria-label="Run mode">
		<button
			type="button"
			onclick={() => chooseMode(false)}
			aria-pressed={!includeWarmups}
			class="rounded-2xl border p-4 text-left transition {!includeWarmups
				? 'border-teal bg-teal-soft/25'
				: 'border-sand bg-card/70 hover:border-teal/45'}"
		>
			<p class="text-[0.62rem] uppercase tracking-[0.16em] text-ink-faint">Final only</p>
			<p class="mt-1 font-serif text-xl text-ink">The Masterstroke</p>
			<p class="mt-1 text-xs leading-relaxed text-ink-soft">
				{problemCount} question{problemCount === 1 ? '' : 's'} · closest to a paper test.
			</p>
		</button>
		<button
			type="button"
			onclick={() => chooseMode(true)}
			aria-pressed={includeWarmups}
			class="rounded-2xl border p-4 text-left transition {includeWarmups
				? 'border-teal bg-teal-soft/25'
				: 'border-sand bg-card/70 hover:border-teal/45'}"
		>
			<p class="text-[0.62rem] uppercase tracking-[0.16em] text-ink-faint">With warmups</p>
			<p class="mt-1 font-serif text-xl text-ink">The full ladder</p>
			<p class="mt-1 text-xs leading-relaxed text-ink-soft">
				{problemCount * 4} items · Levels 1–4. The ungraded Door is skipped.
			</p>
		</button>
	</section>

	<section class="mt-5 rounded-3xl border border-sand bg-card/75 p-4 shadow-sm sm:p-5">
		<div class="flex flex-wrap items-end justify-between gap-2">
			<div>
				<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">Time</p>
				<h2 class="mt-1 font-serif text-2xl text-ink">How long?</h2>
			</div>
			<p class="text-xs text-ink-faint">
				Suggested: {includeWarmups ? recommendedWarmups : recommendedFinal} minutes
			</p>
		</div>
		<div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose run duration">
			{#each durationOptions as option (option)}
				<button
					type="button"
					onclick={() => (durationMinutes = option)}
					aria-pressed={durationMinutes === option}
					class="min-h-11 rounded-full border px-4 py-2 text-xs font-semibold transition {durationMinutes ===
					option
						? 'border-teal bg-teal text-paper'
						: 'border-sand bg-paper text-ink-soft hover:border-teal/45 hover:text-ink'}"
				>
					{option} min
				</button>
			{/each}
		</div>
		<p class="mt-3 text-xs leading-relaxed text-ink-faint">
			Warmup runs include Levels 1–3 plus the Masterstroke. Answers autosave, and the run submits
			automatically when time runs out.
		</p>
	</section>

	<div class="mt-5 flex flex-wrap items-center gap-2">
		<button
			type="button"
			onclick={startRun}
			disabled={starting || problemCount === 0}
			class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60"
		>
			{starting ? 'Starting…' : `Start ${includeWarmups ? 'warmup ' : ''}timed run →`}
		</button>
		<a
			href={`/practice/sets/${data.set.id}`}
			class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
		>
			Back to set
		</a>
	</div>
{/if}

{#if trouble}
	<p class="mt-4 rounded-xl border border-amber/40 bg-amber-soft/25 p-3 text-sm text-ink-soft">{trouble}</p>
{/if}

{#if problemCount === 0}
	<p class="mt-4 rounded-xl border border-sand bg-card/70 p-4 text-sm text-ink-soft">
		This set has no questions, so a timed run cannot start.
	</p>
{/if}
