<script lang="ts">
	import PaperTabs from '#lib/components/PaperTabs.svelte';
	import QuestionOctagon from '#lib/components/QuestionOctagon.svelte';
	import type { PaperIndex } from '#lib/server/paper-store';
import { topicLabel } from '#lib/topic';

	let {
		data
	}: {
		data: { paper: PaperIndex };
	} = $props();

	let filter = $state<'all' | 'm' | 'd'>('all');
	let topicFilter = $state('all');
	const paper = $derived(data.paper);
	const subjects = $derived(
		[...new Set(paper.questions.map((question) => question.topic.split('/')[0]))].sort((a, b) =>
			a.localeCompare(b)
		)
	);
	function subjectCount(subject: string): number {
		return paper.questions.filter((question) => question.topic.split('/')[0] === subject).length;
	}
	const visibleSections = $derived(
		paper.sections.filter((section) =>
			filter === 'all' ? true : filter === 'm' ? section.part === 'Part M' : section.part === 'Part D'
		)
	);
	const partMCount = $derived(paper.questions.filter((question) => question.part === 'Part M').length);
	const partDCount = $derived(paper.questions.filter((question) => question.part === 'Part D').length);
	const clearedCount = $derived(paper.questions.filter((question) => question.cleared).length);
	const attemptedCount = $derived(paper.questions.filter((question) => question.attempted).length);
	const visibleQuestions = $derived(
		paper.questions.filter(
			(question) =>
				visibleSections.some((section) => section.id === question.sectionId) &&
				(topicFilter === 'all' || question.topic.split('/')[0] === topicFilter)
		)
	);
	const visibleSolved = $derived(visibleQuestions.filter((question) => question.cleared).length);
	const visibleInProgress = $derived(
		visibleQuestions.filter((question) => !question.cleared && question.attempted).length
	);
	const visibleNotStarted = $derived(
		visibleQuestions.filter((question) => !question.cleared && !question.attempted).length
	);
	const visibleProgress = $derived(
		visibleQuestions.length === 0 ? 0 : Math.round((visibleSolved / visibleQuestions.length) * 100)
	);
</script>

<svelte:head>
	<title>Practice {paper.shortTitle} — The Quiet Ladder</title>
</svelte:head>

<a
	href={`/papers/${paper.id}`}
	class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
>
	← {paper.shortTitle}
</a>

<section class="mt-4 max-w-3xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">
		{paper.exam} · {paper.year}
	</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">Practice the paper.</h1>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">
		Official order, at your own pace. Pick a number to open the ladder straight at its first
		question. {clearedCount} solved and {attemptedCount} attempted across {paper.totalQuestions}
		questions.
	</p>
</section>

<PaperTabs paperId={paper.id} active="practice" />

<div class="mt-4 flex flex-wrap items-center justify-between gap-2">
	<div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter practice questions">
		<button
			type="button"
			onclick={() => (filter = 'all')}
			aria-pressed={filter === 'all'}
			class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition {filter === 'all'
				? 'border-teal bg-teal text-paper'
				: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
		>
			All {paper.questions.length}
		</button>
		<button
			type="button"
			onclick={() => (filter = 'm')}
			aria-pressed={filter === 'm'}
			class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition {filter === 'm'
				? 'border-teal bg-teal text-paper'
				: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
		>
			Part M {partMCount}
		</button>
		<button
			type="button"
			onclick={() => (filter = 'd')}
			aria-pressed={filter === 'd'}
			class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition {filter === 'd'
				? 'border-teal bg-teal text-paper'
				: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
		>
			Part D {partDCount}
		</button>
	</div>
	<div class="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filter practice questions by subject">
		<button
			type="button"
			onclick={() => (topicFilter = 'all')}
			aria-pressed={topicFilter === 'all'}
			class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition {topicFilter ===
			'all'
				? 'border-teal bg-teal text-paper'
				: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
		>
			All topics
		</button>
		{#each subjects as subject (subject)}
			<button
				type="button"
				onclick={() => (topicFilter = subject)}
				aria-pressed={topicFilter === subject}
				class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition {topicFilter ===
				subject
					? 'border-teal bg-teal text-paper'
					: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
			>
				{topicLabel(subject)} {subjectCount(subject)}
			</button>
		{/each}
	</div>
	<a
		href={`/practice/custom?years=${paper.year}`}
		class="inline-flex min-h-11 items-center justify-center rounded-full border border-teal/35 bg-teal-soft/20 px-4 py-2 text-xs font-semibold text-teal transition hover:border-teal"
	>
		Mix this year with other topics →
	</a>
	<a
		href={`/papers/${paper.id}/report`}
		class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-xs font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
	>
		Finish practice · open report →
	</a>
</div>

<div class="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_248px] lg:items-start">
	<section
		class="rounded-3xl border border-sand bg-card/70 p-3 shadow-sm sm:p-5"
		aria-labelledby="practice-map-heading"
	>
		<div class="flex flex-wrap items-start justify-between gap-2">
			<div>
				<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">Question map</p>
				<h2 id="practice-map-heading" class="mt-1 font-serif text-xl text-ink">Pick a number.</h2>
			</div>
			<p class="w-full text-left text-[0.68rem] leading-relaxed text-ink-faint sm:w-auto sm:max-w-[16rem] sm:text-right">
				Tap a corner number. Use the page buttons to move through all {paper.totalQuestions} questions.
			</p>
		</div>

		<div class="mt-4">
			{#key filter}
				<QuestionOctagon questions={visibleQuestions} paperId={paper.id} />
			{/key}
		</div>

		<p class="mt-3 border-t border-sand/70 pt-3 text-center text-[0.68rem] leading-relaxed text-ink-faint">
			{paper.sections.map((section) => `${section.label} Q${section.from}–${section.to}`).join(' · ')}
		</p>
	</section>

	<aside
		class="rounded-3xl border border-sand bg-card/70 p-4 shadow-sm sm:p-5 lg:sticky lg:top-24"
		aria-labelledby="practice-summary-heading"
	>
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">At a glance</p>
		<h2 id="practice-summary-heading" class="mt-1 font-serif text-xl text-ink">Your paper so far.</h2>

		<div class="mt-4 flex items-baseline justify-between gap-2">
			<span class="text-xs font-semibold text-ink-soft">Solved</span>
			<span class="font-serif text-lg tabular-nums text-ink">
				{visibleSolved}<span class="text-xs text-ink-faint">/{visibleQuestions.length}</span>
			</span>
		</div>
		<div
			class="mt-1.5 h-2 overflow-hidden rounded-full bg-sand"
			role="progressbar"
			aria-label="Practice progress"
			aria-valuemin="0"
			aria-valuemax="100"
			aria-valuenow={visibleProgress}
		>
			<div
				class="h-full rounded-full bg-teal transition-[width] duration-300"
				style={`width: ${visibleProgress}%`}
			></div>
		</div>

		<div class="mt-4 grid gap-1.5 text-xs">
			<div class="flex items-center justify-between gap-2 rounded-lg bg-teal-soft/25 px-2.5 py-1.5">
				<span class="inline-flex items-center gap-2 text-ink-soft">
					<span class="size-2 rounded-full bg-teal"></span>Solved
				</span>
				<span class="font-semibold tabular-nums text-ink">{visibleSolved}</span>
			</div>
			<div class="flex items-center justify-between gap-2 rounded-lg bg-amber-soft/20 px-2.5 py-1.5">
				<span class="inline-flex items-center gap-2 text-ink-soft">
					<span class="size-2 rounded-full bg-amber"></span>In progress
				</span>
				<span class="font-semibold tabular-nums text-ink">{visibleInProgress}</span>
			</div>
			<div class="flex items-center justify-between gap-2 rounded-lg bg-sand/40 px-2.5 py-1.5">
				<span class="inline-flex items-center gap-2 text-ink-soft">
					<span class="size-2 rounded-full bg-sand-deep"></span>Not started
				</span>
				<span class="font-semibold tabular-nums text-ink">{visibleNotStarted}</span>
			</div>
		</div>

		<a
			href={`/papers/${paper.id}/report`}
			class="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
		>
			Finish practice · report
		</a>
		<p class="mt-3 text-[0.68rem] leading-relaxed text-ink-faint">
			A number turns teal only after all five ladder steps are cleared.
		</p>
	</aside>
</div>
