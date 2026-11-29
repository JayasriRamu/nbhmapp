<script lang="ts">
	import PaperTabs from '#lib/components/PaperTabs.svelte';
	import PaperTopicReport from '#lib/components/PaperTopicReport.svelte';
	import type { PaperAttemptSummary } from '#lib/types';
	import type { PaperIndex } from '#lib/server/paper-store';

	let {
		data
	}: {
		data: { paper: PaperIndex; attempts: PaperAttemptSummary[] };
	} = $props();

	const paper = $derived(data.paper);
	const reportItems = $derived(
		paper.questions.map((question) => ({
			number: question.number,
			topic: question.topic,
			solved: question.cleared,
			attempted: question.attempted
		}))
	);
</script>

<svelte:head>
	<title>Report · {paper.shortTitle} — The Quiet Ladder</title>
</svelte:head>

<a
	href={`/papers/${paper.id}`}
	class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
>
	← {paper.shortTitle}
</a>

<section class="mt-4 max-w-3xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">The whole paper</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">Your paper report.</h1>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">
		Practice progress by subject, with the questions still untouched. A question is solved when
		all five ladder steps are cleared, and attempted when at least one answer has been recorded.
	</p>
</section>

<PaperTabs paperId={paper.id} active="report" />

<div class="mt-4 flex flex-wrap gap-2">
	<a
		href={`/papers/${paper.id}/practice`}
		class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
	>
		← Practice more questions
	</a>
	<a
		href={`/papers/${paper.id}/test`}
		class="inline-flex min-h-11 items-center justify-center rounded-full border border-amber/35 bg-amber-soft/25 px-4 py-2 text-sm font-semibold text-amber-ink transition hover:bg-amber-soft/40"
	>
		Take the real test
	</a>
</div>

<div class="mt-4">
	<PaperTopicReport
		items={reportItems}
		title="A dashboard for the whole paper."
		intro="The pie shows the overall balance, and the bars compare solved, attempted, and untouched questions inside each subject. Switch to Table only when you want the question-by-question detail."
	/>
</div>

{#if data.attempts.length > 0}
	<section class="mt-4 rounded-3xl border border-sand bg-card/70 p-4 shadow-sm sm:p-5" aria-labelledby="report-attempts">
		<div class="flex flex-wrap items-end justify-between gap-2">
			<div>
				<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Timed sittings</p>
				<h2 id="report-attempts" class="mt-0.5 font-serif text-xl text-ink">Recent test reports</h2>
			</div>
			<span class="text-xs text-ink-faint">Latest {data.attempts.length}</span>
		</div>
		<div class="mt-3 grid gap-2">
			{#each data.attempts as attempt (attempt.id)}
				<a
					href={`/papers/${paper.id}/result/${attempt.id}`}
					class="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-paper/60 px-4 py-3 text-sm text-ink-soft transition hover:border-teal/45 hover:bg-teal-soft/15"
				>
					<span>{attempt.submittedAt ? attempt.submittedAt.slice(0, 10) : 'Submitted'}</span>
					<span class="font-bold tabular-nums text-ink">
						M {attempt.mScore ?? '—'} · D {attempt.dScore ?? '—'}
					</span>
				</a>
			{/each}
		</div>
	</section>
{/if}
