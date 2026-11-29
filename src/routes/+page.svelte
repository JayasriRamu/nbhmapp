<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import MoodPicker from '#lib/components/MoodPicker.svelte';
	import PaperPlanCard from '#lib/components/PaperPlanCard.svelte';
	import type { ExamCycle } from '#lib/exam-cycle';
	import type { PaperPlanSummary } from '#lib/paper-plan';
	import { rankFor } from '#lib/rewards';
	import { actGlyph } from '#lib/topic';
	import type { Mood, PlanResponse, ProblemSummary } from '#lib/types';

	let {
		data
	}: {
		data: {
			summaries: ProblemSummary[];
			portfolioCount: number;
			paperPlan: PaperPlanSummary | null;
			examTarget: ExamCycle;
			paper: { id: string; shortTitle: string; exam: string; year: number } | null;
		};
	} = $props();

	let plan = $state<PlanResponse | null>(null);
	let loading = $state(false);
	let trouble = $state('');
	let mood = $state<Mood>('moderate');

	const levels = $derived(data.summaries.reduce((total, item) => total + item.level_count, 0));
	const cleared = $derived(data.summaries.reduce((total, item) => total + item.cleared_count, 0));
	const masterstrokes = $derived(
		data.summaries.reduce((total, item) => total + item.masterstrokes, 0)
	);
	const sparks = $derived(data.summaries.reduce((total, item) => total + item.sparks, 0));
	const rank = $derived(rankFor(sparks));
	const progressPercent = $derived(
		levels === 0 ? 0 : Math.round((cleared / levels) * 100)
	);

	const moodLabel = $derived(
		plan
			? ({ high: 'high-energy', moderate: 'moderate-focus', chill: 'chill' } as const)[plan.mood]
			: ''
	);

	async function choose() {
		loading = true;
		trouble = '';
		try {
			const response = await fetch('/api/session', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ mood })
			});
			if (!response.ok) throw new Error('The path could not be drawn just now.');
			plan = (await response.json()) as PlanResponse;
		} catch (err) {
			trouble = (err as Error).message;
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>The Quiet Ladder — one small step</title>
</svelte:head>

<div class="mx-auto max-w-2xl">
	<section class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<p class="text-[0.62rem] uppercase tracking-[0.22em] text-amber-ink">Today's climb</p>
			<h1 class="mt-1 font-serif text-2xl leading-tight tracking-tight text-ink sm:text-3xl">
				Ready for one small step?
			</h1>
			<p class="mt-1 text-sm leading-relaxed text-ink-soft">
				Pick your energy. We’ll find the next rung.
			</p>
		</div>
		<span
			class="mt-0.5 flex shrink-0 items-center gap-1 rounded-full border border-amber/40 bg-amber-soft/30 px-2.5 py-1.5 text-xs font-semibold text-amber-ink"
			title={`${sparks} curiosity sparks`}
		>
			<span aria-hidden="true">✦</span>
			{sparks}
		</span>
	</section>

	<section class="mt-4 rounded-3xl border border-sand bg-card/90 p-4 shadow-sm sm:p-5">
		<div class="flex items-center justify-between gap-3">
			<p class="text-sm font-semibold text-ink">How is your energy?</p>
			<p class="text-[0.62rem] uppercase tracking-[0.16em] text-ink-faint">Pick one</p>
		</div>

		<MoodPicker selected={mood} onselect={(next) => (mood = next)} disabled={loading} />

		<button
			type="button"
			onclick={choose}
			disabled={loading}
			class="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-teal px-4 text-sm font-semibold text-paper shadow-sm shadow-teal/30 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0"
		>
			{#if loading}
				Choosing a gentle path…
			{:else}
				Start today’s session
				<Icon name="arrow-right" size={16} />
			{/if}
		</button>

		{#if trouble}
			<p class="mt-2 text-center text-xs text-amber-ink" role="status">{trouble}</p>
		{:else}
			<p class="mt-2 text-center text-[0.68rem] text-ink-faint">No streaks. No countdowns.</p>
		{/if}
	</section>

	{#if data.paper}
		<div class="mt-4">
			<PaperPlanCard paper={data.paper} plan={data.paperPlan} examTarget={data.examTarget} />
		</div>
	{/if}

	{#if plan}
		<section class="mt-4 rounded-3xl border border-sand bg-card/75 p-4 shadow-sm sm:p-5">
			<div class="flex items-baseline justify-between gap-3">
				<h2 class="font-serif text-xl text-ink">Your {moodLabel} path</h2>
				<button
					type="button"
					onclick={() => (plan = null)}
					class="text-xs text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
				>
					Clear
				</button>
			</div>

			{#if plan.items.length === 0}
				<p class="mt-3 rounded-2xl border border-sand bg-paper/60 p-4 text-sm text-ink-soft">
					Everything is quiet on the map. Visit the gallery to tend a reflection, or open a
					problem to revisit a solved step.
				</p>
			{:else}
				<ul class="mt-3 grid gap-2">
					{#each plan.items as item (item.problemId + item.level)}
						<li>
							<a
								href={`/problem/${item.problemId}?level=${item.level}`}
								class="flex items-center justify-between gap-3 rounded-2xl border border-sand bg-paper/70 p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-teal/50 hover:bg-teal-soft/20 hover:shadow-md"
							>
								<span class="min-w-0">
									<span class="block truncate font-serif text-base text-ink">{item.title}</span>
									<span class="mt-0.5 block text-xs leading-relaxed text-ink-soft">{item.reason}</span>
								</span>
								<span
									class="max-w-[42%] shrink-0 rounded-full bg-sand/70 px-2.5 py-1 text-right text-[0.6rem] uppercase tracking-[0.1em] text-ink-soft"
								>
									{item.levelLabel}
								</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/if}

	<section class="mt-4 rounded-2xl border border-sand bg-card/80 p-4 shadow-sm">
		<div class="flex items-baseline justify-between gap-3">
			<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Ladder progress</p>
			<p class="text-xs text-amber-ink">{rank.label}</p>
		</div>
		<div
			class="mt-2 h-2 overflow-hidden rounded-full bg-sand/80"
			role="progressbar"
			aria-label="Ladder progress"
			aria-valuemin={0}
			aria-valuemax={levels}
			aria-valuenow={cleared}
		>
			<div
				class="h-full rounded-full bg-teal transition-[width] duration-500"
				style={`width: ${progressPercent}%`}
			></div>
		</div>
		<div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
			<span><span class="font-semibold text-ink">{cleared}</span> / {levels} steps</span>
			<span><span class="font-semibold text-ink">✦ {sparks}</span> sparks</span>
			<span><span class="font-semibold text-ink">{masterstrokes}</span> masterstrokes</span>
			<span><span class="font-semibold text-ink">{data.portfolioCount}</span> gallery notes</span>
			<a
				href="/map"
				class="ml-auto font-medium text-teal underline decoration-teal/40 underline-offset-4 hover:text-ink"
			>
				View map →
			</a>
		</div>
	</section>

	<details class="group mt-4 rounded-2xl border border-sand bg-card/65 p-4 shadow-sm">
		<summary
			class="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden"
		>
			<span>How a problem unfolds</span>
			<span class="text-ink-faint transition group-open:rotate-180" aria-hidden="true">⌄</span>
		</summary>
		<div class="mt-3 grid gap-2 text-xs text-ink-soft sm:grid-cols-3">
			<div class="rounded-xl border border-sand bg-paper/60 p-3">
				<span class="flex items-center gap-1.5 font-serif text-sm text-ink">
					<span class="text-amber-ink" aria-hidden="true">{actGlyph(0)}</span>
					Phase I · The Door
				</span>
				<p class="mt-1 leading-relaxed">
					Choose a way in, or take the shortcut if the ground already feels solid.
				</p>
			</div>
			<div class="rounded-xl border border-sand bg-paper/60 p-3">
				<span class="flex items-center gap-1.5 font-serif text-sm text-ink">
					<span class="text-amber-ink" aria-hidden="true">{actGlyph(1)}</span>
					Phase II · The crossroads
				</span>
				<p class="mt-1 leading-relaxed">
					Three independent warmups: Spark, Concept, and Technique. Take them in any order.
				</p>
			</div>
			<div class="rounded-xl border border-amber/40 bg-amber-soft/25 p-3">
				<span class="flex items-center gap-1.5 font-serif text-sm text-ink">
					<span class="text-amber-ink" aria-hidden="true">{actGlyph(4)}</span>
					Phase III · The Masterstroke
				</span>
				<p class="mt-1 leading-relaxed">
					The final problem unlocks only after the three ways in are clear, or by the Door
					shortcut.
				</p>
			</div>
		</div>
		<p class="mt-3 text-[0.68rem] leading-relaxed text-ink-faint">
			Warmups are kept independent of the final problem, so the reveal stays fresh.
		</p>
	</details>
</div>
