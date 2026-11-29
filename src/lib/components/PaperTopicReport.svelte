<script lang="ts">
	import { buildPaperReport, type PaperReportItem, type PaperTopicStatus } from '#lib/paper-report';
	import { topicLabel } from '#lib/topic';

	let {
		items,
		intro,
		title = 'How the paper is taking shape.'
	}: {
		items: PaperReportItem[];
		intro: string;
		title?: string;
	} = $props();

	let view = $state<'chart' | 'table'>('chart');
	const report = $derived(buildPaperReport(items));
	const untouchedTopics = $derived(
		report.topics.filter((topic) => topic.status === 'not-attempted').length
	);
	const solvedPercent = $derived(Math.round(percent(report.solved, report.total)));

	function statusLabel(status: PaperTopicStatus): string {
		if (status === 'complete') return 'Complete';
		if (status === 'not-attempted') return 'Not attempted';
		return 'In progress';
	}

	function statusClass(status: PaperTopicStatus): string {
		if (status === 'complete') return 'border-teal/40 bg-teal-soft/35 text-teal';
		if (status === 'not-attempted') return 'border-sand-deep bg-paper text-ink-faint';
		return 'border-amber/40 bg-amber-soft/30 text-amber-ink';
	}

	function percent(count: number, total: number): number {
		if (total === 0) return 0;
		return Math.max(0, Math.min(100, (count / total) * 100));
	}

	function attemptedOnly(): number {
		return Math.max(0, report.attempted - report.solved);
	}

	function donutBackground(): string {
		const solved = percent(report.solved, report.total);
		const attempted = percent(report.attempted, report.total);
		return `conic-gradient(var(--color-teal) 0 ${solved}%, var(--color-amber) ${solved}% ${attempted}%, var(--color-sand-deep) ${attempted}% 100%)`;
	}

	function subtopicLabel(topic: string): string {
		return topicLabel(topic.split('/')[1] ?? topic);
	}
</script>

<section class="rounded-3xl border border-sand bg-card/70 p-4 shadow-sm sm:p-5" aria-labelledby="paper-report-heading">
	<div class="flex flex-wrap items-baseline justify-between gap-2">
		<div>
			<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Paper report</p>
			<h2 id="paper-report-heading" class="mt-1 font-serif text-2xl text-ink">{title}</h2>
		</div>
		<span class="rounded-full bg-sand/70 px-3 py-1 text-xs text-ink-soft">
			{report.total} questions · {report.topics.length} subjects
		</span>
	</div>
	<p class="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">{intro}</p>

	<div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
		<div class="rounded-xl border border-teal/30 bg-teal-soft/20 p-3">
			<p class="text-[0.6rem] uppercase tracking-[0.12em] text-teal">Solved</p>
			<p class="mt-1 font-serif text-2xl tabular-nums text-ink">
				{report.solved}<span class="text-sm text-ink-faint">/{report.total}</span>
			</p>
		</div>
		<div class="rounded-xl border border-sand bg-paper/65 p-3">
			<p class="text-[0.6rem] uppercase tracking-[0.12em] text-ink-faint">Attempted</p>
			<p class="mt-1 font-serif text-2xl tabular-nums text-ink">
				{report.attempted}<span class="text-sm text-ink-faint">/{report.total}</span>
			</p>
		</div>
		<div class="rounded-xl border border-sand bg-paper/65 p-3">
			<p class="text-[0.6rem] uppercase tracking-[0.12em] text-ink-faint">Not attempted</p>
			<p class="mt-1 font-serif text-2xl tabular-nums text-ink">
				{report.notAttempted}<span class="text-sm text-ink-faint">/{report.total}</span>
			</p>
		</div>
		<div class="rounded-xl border border-amber/30 bg-amber-soft/20 p-3">
			<p class="text-[0.6rem] uppercase tracking-[0.12em] text-amber-ink">Subjects untouched</p>
			<p class="mt-1 font-serif text-2xl tabular-nums text-ink">
				{untouchedTopics}<span class="text-sm text-ink-faint">/{report.topics.length}</span>
			</p>
		</div>
	</div>
</section>

<section class="mt-3 rounded-3xl border border-sand bg-card/70 p-4 shadow-sm sm:p-5" aria-labelledby="paper-report-view">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Dashboard</p>
			<h3 id="paper-report-view" class="mt-0.5 font-serif text-xl text-ink">The paper at a glance</h3>
		</div>
		<div class="inline-flex rounded-full border border-sand bg-paper/70 p-1" role="group" aria-label="Report view">
			<button
				type="button"
				onclick={() => (view = 'chart')}
				aria-pressed={view === 'chart'}
				class="min-h-11 rounded-full px-4 text-xs font-semibold transition {view === 'chart'
					? 'bg-teal text-paper shadow-sm shadow-teal/20'
					: 'text-ink-soft hover:bg-card hover:text-ink'}"
			>
				Chart
			</button>
			<button
				type="button"
				onclick={() => (view = 'table')}
				aria-pressed={view === 'table'}
				class="min-h-11 rounded-full px-4 text-xs font-semibold transition {view === 'table'
					? 'bg-teal text-paper shadow-sm shadow-teal/20'
					: 'text-ink-soft hover:bg-card hover:text-ink'}"
			>
				Table
			</button>
		</div>
	</div>

	{#if view === 'chart'}
		<div class="mt-4 grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
			<div class="rounded-2xl border border-sand bg-paper/55 p-4">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">Overall balance</p>
					<span class="rounded-full bg-card px-2 py-0.5 text-[0.6rem] font-semibold tabular-nums text-ink-soft">
						{solvedPercent}% solved
					</span>
				</div>
				<div class="mt-4 flex justify-center">
					<div
						class="relative size-44 rounded-full shadow-inner"
						style={`background: ${donutBackground()}`}
						role="img"
						aria-label={`${report.solved} solved, ${attemptedOnly()} attempted but not solved, ${report.notAttempted} untouched out of ${report.total} questions`}
					>
						<div class="absolute inset-[18%] flex flex-col items-center justify-center rounded-full bg-card text-center shadow-sm">
							<p class="font-serif text-3xl tabular-nums leading-none text-ink">{solvedPercent}%</p>
							<p class="mt-1 text-[0.58rem] uppercase tracking-[0.14em] text-ink-faint">solved</p>
						</div>
					</div>
				</div>
				<div class="mt-4 grid gap-1.5 text-xs">
					<div class="flex items-center justify-between gap-2 rounded-lg bg-teal-soft/20 px-2.5 py-1.5">
						<span class="inline-flex items-center gap-2 text-ink-soft"><span class="size-2 rounded-full bg-teal"></span>Solved</span>
						<span class="font-semibold tabular-nums text-ink">{report.solved}</span>
					</div>
					<div class="flex items-center justify-between gap-2 rounded-lg bg-amber-soft/20 px-2.5 py-1.5">
						<span class="inline-flex items-center gap-2 text-ink-soft"><span class="size-2 rounded-full bg-amber"></span>Attempted only</span>
						<span class="font-semibold tabular-nums text-ink">{attemptedOnly()}</span>
					</div>
					<div class="flex items-center justify-between gap-2 rounded-lg bg-sand/40 px-2.5 py-1.5">
						<span class="inline-flex items-center gap-2 text-ink-soft"><span class="size-2 rounded-full bg-sand-deep"></span>Untouched</span>
						<span class="font-semibold tabular-nums text-ink">{report.notAttempted}</span>
					</div>
				</div>
			</div>

			<div class="rounded-2xl border border-sand bg-paper/55 p-4">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">Subject balance</p>
					<p class="text-[0.65rem] text-ink-faint">{report.topics.length} subjects</p>
				</div>
				<div class="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
					{#each report.topics as topic (topic.topic)}
						<div>
							<div class="flex items-baseline justify-between gap-2">
								<p class="truncate text-sm font-semibold text-ink">{topicLabel(topic.topic)}</p>
								<p class="shrink-0 text-xs tabular-nums text-ink-faint">{topic.solved}/{topic.total}</p>
							</div>
							<div
								class="mt-1.5 flex h-2.5 overflow-hidden rounded-full bg-sand"
								role="img"
								aria-label={`${topicLabel(topic.topic)}: ${topic.solved} solved, ${Math.max(0, topic.attempted - topic.solved)} attempted but not solved, ${topic.notAttempted} untouched`}
							>
								<span class="block bg-teal" style={`width: ${percent(topic.solved, topic.total)}%`}></span>
								<span
									class="block bg-amber"
									style={`width: ${percent(Math.max(0, topic.attempted - topic.solved), topic.total)}%`}
								></span>
								<span
									class="block bg-sand-deep/60"
									style={`width: ${percent(topic.notAttempted, topic.total)}%`}
								></span>
							</div>
							<p class="mt-1 text-[0.68rem] text-ink-faint">
								{topic.attempted} attempted · {topic.notAttempted} untouched
							</p>
						</div>
					{/each}
				</div>
			</div>
		</div>
	{:else}
		<div class="mt-4">
			<div class="flex flex-wrap items-end justify-between gap-2">
				<div>
					<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Table</p>
					<h4 class="mt-0.5 font-serif text-lg text-ink">Subject by subject</h4>
				</div>
				<p class="text-xs text-ink-faint">Question numbers are official Q1–Q40.</p>
			</div>

			<div class="mt-2 overflow-x-auto">
				<table class="w-full border-collapse text-left text-xs sm:text-sm">
					<thead>
						<tr class="border-y border-sand text-[0.58rem] uppercase tracking-[0.08em] text-ink-faint sm:text-[0.6rem] sm:tracking-[0.12em]">
							<th scope="col" class="px-2 py-2 font-semibold sm:px-5">Subject</th>
							<th scope="col" class="px-2 py-2 font-semibold sm:px-3">Solved</th>
							<th scope="col" class="hidden px-2 py-2 font-semibold sm:table-cell sm:px-3">Attempted</th>
							<th scope="col" class="px-2 py-2 font-semibold sm:px-3">Untouched</th>
							<th scope="col" class="px-2 py-2 font-semibold sm:px-5">Status</th>
						</tr>
					</thead>
					<tbody>
						{#each report.topics as topic (topic.topic)}
							<tr class="border-b border-sand/70 align-top last:border-0">
								<td class="px-2 py-3 sm:px-5">
									<p class="break-words font-semibold text-ink">{topicLabel(topic.topic)}</p>
									<p class="mt-0.5 text-[0.68rem] leading-relaxed text-ink-faint sm:text-xs">
										{topic.total} questions · Q{topic.questionNumbers.join(', Q')}
									</p>
									<details class="group mt-1">
										<summary class="inline-flex min-h-11 cursor-pointer items-center text-[0.66rem] text-ink-faint transition hover:text-ink sm:text-[0.68rem]">
											Subtopics
										</summary>
										<ul class="mt-1 space-y-0.5 text-[0.68rem] leading-relaxed text-ink-soft sm:text-xs">
											{#each topic.questions as question (question.number)}
												<li>
													Q{question.number} · {subtopicLabel(question.topic)}
													<span class="ml-1 {question.solved ? 'text-teal' : question.attempted ? 'text-amber-ink' : 'text-ink-faint'}">
														{question.solved ? 'solved' : question.attempted ? 'attempted' : 'untouched'}
													</span>
												</li>
											{/each}
										</ul>
									</details>
								</td>
								<td class="px-2 py-3 tabular-nums text-ink sm:px-3">
									{topic.solved}/{topic.total}
								</td>
								<td class="hidden px-2 py-3 tabular-nums text-ink-soft sm:table-cell sm:px-3">{topic.attempted}</td>
								<td class="px-2 py-3 sm:px-3">
									{#if topic.unattemptedNumbers.length > 0}
										<p class="text-[0.68rem] leading-relaxed text-ink-soft sm:text-xs">
											Q{topic.unattemptedNumbers.join(', Q')}
										</p>
									{:else}
										<p class="text-[0.68rem] text-teal sm:text-xs">None</p>
									{/if}
								</td>
								<td class="px-2 py-3 sm:px-5">
									<span class="inline-flex rounded-full border px-1.5 py-0.5 text-[0.52rem] uppercase tracking-[0.06em] sm:px-2.5 sm:py-1 sm:text-[0.6rem] sm:tracking-[0.1em] {statusClass(topic.status)}">
										{statusLabel(topic.status)}
									</span>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}
</section>
