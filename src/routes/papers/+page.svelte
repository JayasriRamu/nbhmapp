<script lang="ts">
	import type { ExamCycle } from '#lib/exam-cycle';
	import type { PaperDefinition } from '#lib/papers';
	import type { PracticeSubjectCatalog } from '#lib/practice-pool';

	let {
		data
	}: {
		data: {
			papers: Array<PaperDefinition & { questionCount: number }>;
			topicCatalog: PracticeSubjectCatalog[];
			examTarget: ExamCycle;
		};
	} = $props();

	const years = $derived([...new Set(data.papers.map((paper) => paper.year))].sort((a, b) => b - a));
	let selectedYear = $state<number | 'all'>('all');
	let view = $state<'year' | 'topic'>('year');
	let topicYear = $state<number | 'all'>('all');
	let topicQuery = $state('');
	const visible = $derived(
		selectedYear === 'all'
			? data.papers
			: data.papers.filter((paper) => paper.year === selectedYear)
	);
	const topicYears = $derived(
		[...new Set(data.topicCatalog.flatMap((subject) => Object.keys(subject.years).map(Number)))]
			.sort((a, b) => b - a)
	);

	function countFor(years: Record<number, number>): number {
		return topicYear === 'all' ? Object.values(years).reduce((total, count) => total + count, 0) : (years[topicYear] ?? 0);
	}

	const visibleSubjects = $derived.by(() => {
		const query = topicQuery.trim().toLowerCase();
		return data.topicCatalog.filter((subject) => {
			if (countFor(subject.years) === 0) return false;
			if (!query) return true;
			return (
				subject.label.toLowerCase().includes(query) ||
				subject.subject.toLowerCase().includes(query) ||
				subject.topics.some((topic) => topic.label.toLowerCase().includes(query))
			);
		});
	});

	function builderHref(): string {
		const params = new URLSearchParams();
		if (topicYear !== 'all') params.set('years', String(topicYear));
		const query = params.toString();
		return query ? `/practice/custom?${query}` : '/practice/custom';
	}

	function subjectHref(subject: string): string {
		const params = new URLSearchParams();
		if (topicYear !== 'all') params.set('years', String(topicYear));
		params.set('subjects', subject);
		return `/practice/custom?${params.toString()}`;
	}
</script>

<svelte:head>
	<title>Past papers — The Quiet Ladder</title>
</svelte:head>

<section class="max-w-2xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Previous-year questions</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">The papers, kept whole.</h1>
	<p class="mt-3 text-sm leading-relaxed text-ink-soft">
		Choose a year to practise the official questions in the ladder, or sit the complete paper in
		its original three-hour window. Only real previous-year papers appear here; rehearsal sets stay
		on the problem map.
	</p>
	<p class="mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-teal/30 bg-teal-soft/20 px-3 py-1.5 text-xs text-teal">
		<span class="font-semibold text-ink">Next target · {data.examTarget.label}</span>
		<span aria-hidden="true">·</span>
		<span>Expected in {data.examTarget.monthLabel}</span>
	</p>
	<div class="mt-5 flex flex-wrap items-center gap-2">
		<a
			href="/practice/custom"
			class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
		>
			Build a custom practice set →
		</a>
		<a
			href="/practice/custom"
			class="text-xs font-semibold text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
		>
			Mix years and topics
		</a>
	</div>
</section>

<div class="mt-6 flex flex-wrap gap-1.5" role="group" aria-label="Browse past papers">
	<button
		type="button"
		onclick={() => (view = 'year')}
		aria-pressed={view === 'year'}
		class="min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition {view === 'year'
			? 'border-teal bg-teal text-paper shadow-sm shadow-teal/20'
			: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
	>
		By year
	</button>
	<button
		type="button"
		onclick={() => (view = 'topic')}
		aria-pressed={view === 'topic'}
		class="min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition {view === 'topic'
			? 'border-teal bg-teal text-paper shadow-sm shadow-teal/20'
			: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
	>
		By topic
	</button>
</div>

{#if years.length > 0}
	{#if view === 'year'}
	<section class="mt-7" aria-labelledby="year-heading">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h2 id="year-heading" class="font-serif text-xl text-ink">Choose a year</h2>
			<p class="text-xs text-ink-faint">More years will appear here as papers are added.</p>
		</div>
		<div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter papers by year">
			<button
				type="button"
				onclick={() => (selectedYear = 'all')}
				aria-pressed={selectedYear === 'all'}
				class="min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition {selectedYear ===
				'all'
					? 'border-teal bg-teal text-paper shadow-sm shadow-teal/20'
					: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45 hover:bg-teal-soft/20'}"
			>
				All years
			</button>
			{#each years as year (year)}
				<button
					type="button"
					onclick={() => (selectedYear = year)}
					aria-pressed={selectedYear === year}
					class="min-h-11 rounded-full border px-4 py-2 text-sm font-bold tabular-nums transition {selectedYear ===
					year
						? 'border-teal bg-teal text-paper shadow-sm shadow-teal/20'
						: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45 hover:bg-teal-soft/20'}"
				>
					{year}
				</button>
			{/each}
		</div>
	</section>

	<section class="mt-8" aria-label="Paper timeline">
		<div class="relative border-l border-sand pl-5 sm:pl-8">
			{#each visible as paper (paper.id)}
				<article class="relative pb-8 last:pb-0">
					<span
						class="absolute -left-[1.72rem] top-1.5 size-3 rounded-full border-2 border-paper bg-amber shadow-sm sm:-left-[2.24rem]"
						aria-hidden="true"
					></span>
					<div class="rounded-3xl border border-sand bg-card/85 p-5 shadow-sm sm:p-6">
						<div class="flex flex-wrap items-start justify-between gap-3">
							<div>
								<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">
									{paper.exam} · {paper.year}
								</p>
								<h2 class="mt-1 font-serif text-2xl leading-tight text-ink">
									{paper.shortTitle}
								</h2>
								<p class="mt-1 text-sm text-ink-soft">{paper.title}</p>
							</div>
							<span class="rounded-full border border-sand-deep bg-paper/70 px-3 py-1 text-xs font-bold tabular-nums text-ink-soft">
								{paper.questionCount} questions
							</span>
						</div>

						<div class="mt-4 flex flex-wrap gap-2 text-xs text-ink-soft">
							<span class="rounded-full bg-paper-deep/70 px-2.5 py-1">{paper.date}</span>
							<span class="rounded-full bg-paper-deep/70 px-2.5 py-1">
								{paper.durationMinutes / 60} hours
							</span>
							<span class="rounded-full bg-paper-deep/70 px-2.5 py-1">
								Max M-Score {paper.maxMScore}
							</span>
							<span class="rounded-full bg-paper-deep/70 px-2.5 py-1">
								Max D-Score {paper.maxDScore}
							</span>
						</div>

						<div class="mt-4 grid gap-2 sm:grid-cols-2">
							{#each paper.sections as section (section.id)}
								<div class="rounded-xl border border-sand bg-paper/55 px-3 py-2 text-xs text-ink-soft">
									<span class="font-semibold text-ink">{section.label}</span>
									<span class="ml-1">Q{section.from}–Q{section.to}</span>
								</div>
							{/each}
						</div>

						<div class="mt-5 flex flex-col gap-2 sm:flex-row">
							<a
								href={`/papers/${paper.id}/test`}
								class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
							>
								Take as a real test
							</a>
							<a
								href={`/papers/${paper.id}/practice`}
								class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-5 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/50 hover:text-ink"
							>
								Practice the paper
							</a>
							<a
								href={`/papers/${paper.id}/report`}
								class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-5 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/50 hover:text-ink"
							>
								Open report
							</a>
						</div>
					</div>
				</article>
			{:else}
				<p class="rounded-2xl border border-sand bg-card/70 p-5 text-sm text-ink-soft">
					No papers match that year yet.
				</p>
			{/each}
		</div>
	</section>
	{:else}
		<section class="mt-7" aria-labelledby="topic-heading">
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h2 id="topic-heading" class="font-serif text-xl text-ink">Choose a topic</h2>
					<p class="mt-1 text-xs text-ink-faint">
						Tap a subject to open the builder with that year and subject ready. Narrow to a
						subtopic there.
					</p>
				</div>
				<div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter topics by year">
					<button
						type="button"
						onclick={() => (topicYear = 'all')}
						aria-pressed={topicYear === 'all'}
						class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition {topicYear ===
						'all'
							? 'border-teal bg-teal text-paper'
							: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
					>
						All years
					</button>
					{#each topicYears as year (year)}
						<button
							type="button"
							onclick={() => (topicYear = year)}
							aria-pressed={topicYear === year}
							class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-bold tabular-nums transition {topicYear ===
							year
								? 'border-teal bg-teal text-paper'
								: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
						>
							{year}
						</button>
					{/each}
				</div>
			</div>

			<div class="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
				<label class="block w-full sm:max-w-sm">
					<span class="sr-only">Search subjects or topics</span>
					<input
						type="search"
						bind:value={topicQuery}
						placeholder="Search subjects or topics…"
						class="min-h-11 w-full rounded-xl border border-sand-deep bg-paper px-3 py-2 text-sm text-ink outline-none transition placeholder:text-ink-faint/70 focus:border-teal"
					/>
				</label>
				<p class="text-xs text-ink-faint">
					{visibleSubjects.length}
					{visibleSubjects.length === 1 ? 'subject' : 'subjects'}
				</p>
			</div>

			<a
				href={builderHref()}
				class="mt-3 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-teal/35 bg-teal-soft/20 px-4 py-3 text-sm font-semibold text-teal transition hover:border-teal hover:bg-teal-soft/35"
			>
				<span>All topics</span>
				<span>Open builder →</span>
			</a>

			{#if visibleSubjects.length > 0}
				<div
					class="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
				>
					{#each visibleSubjects as subject (subject.subject)}
						<a
							href={subjectHref(subject.subject)}
							class="group flex min-h-24 flex-col justify-between rounded-xl border border-sand bg-card/75 p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal/50 hover:bg-teal-soft/15"
						>
							<span class="flex items-start justify-between gap-2">
								<span class="text-base font-semibold leading-snug text-ink">{subject.label}</span>
								<span
									class="shrink-0 rounded-full border border-sand-deep bg-paper/80 px-2 py-0.5 text-xs font-bold tabular-nums text-ink-soft"
								>
									{countFor(subject.years)}
								</span>
							</span>
							<span class="mt-3 flex items-center justify-between gap-2 text-xs text-ink-faint">
								<span>{subject.topics.length} subtopics</span>
								<span class="font-semibold text-teal transition group-hover:translate-x-0.5">
									Open →
								</span>
							</span>
						</a>
					{/each}
				</div>
			{:else}
				<p class="mt-3 rounded-xl border border-sand bg-card/70 p-4 text-sm text-ink-soft">
					No subjects match “{topicQuery}” in this year.
				</p>
			{/if}
		</section>
	{/if}
{:else}
	<p class="mt-8 rounded-2xl border border-sand bg-card/70 p-5 text-sm text-ink-soft">
		No previous-year papers are in the archive yet.
	</p>
{/if}
