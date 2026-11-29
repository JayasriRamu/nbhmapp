<script lang="ts">
	import PaperPlanCard from '#lib/components/PaperPlanCard.svelte';
	import PaperTabs from '#lib/components/PaperTabs.svelte';
	import type { ExamCycle } from '#lib/exam-cycle';
	import type { PaperPlanSummary } from '#lib/paper-plan';
	import type { PaperAttemptSummary } from '#lib/types';
	import type { ActivePaperSession, PaperIndex } from '#lib/server/paper-store';

	let {
		data
	}: {
		data: {
			paper: PaperIndex;
			attempts: PaperAttemptSummary[];
			active: ActivePaperSession | null;
			plan: PaperPlanSummary | null;
			examTarget: ExamCycle;
		};
	} = $props();

	const paper = $derived(data.paper);
	const partMCount = $derived(paper.questions.filter((question) => question.part === 'Part M').length);
	const partDCount = $derived(paper.questions.filter((question) => question.part === 'Part D').length);
	const activeMinutes = $derived(
		data.active ? Math.max(0, Math.ceil(data.active.remainingSeconds / 60)) : 0
	);
	const clearedCount = $derived(paper.questions.filter((question) => question.cleared).length);
	const attemptedCount = $derived(paper.questions.filter((question) => question.attempted).length);
	const untouchedCount = $derived(paper.questions.length - attemptedCount);
</script>

<svelte:head>
	<title>{paper.shortTitle} — The Quiet Ladder</title>
</svelte:head>

<a href="/papers" class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink">
	← Past papers
</a>

<section class="mt-4 max-w-3xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">
		{paper.exam} · {paper.year}
	</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">{paper.shortTitle}</h1>
	<p class="mt-2 text-lg text-ink-soft">{paper.title}</p>
	<p class="mt-3 text-sm leading-relaxed text-ink-soft">{paper.description}</p>

	<div class="mt-4 flex flex-wrap gap-2 text-xs">
		<span class="rounded-full border border-sand-deep bg-paper/70 px-3 py-1.5 text-ink-soft">
			{paper.date}
		</span>
		<span class="rounded-full border border-sand-deep bg-paper/70 px-3 py-1.5 text-ink-soft">
			{paper.totalQuestions} questions · {paper.durationMinutes / 60} hours
		</span>
		<span class="rounded-full border border-sand-deep bg-paper/70 px-3 py-1.5 text-ink-soft">
			{partMCount} Part M · {partDCount} Part D
		</span>
	</div>
</section>

<PaperTabs paperId={paper.id} active="overview" />

<div class="mt-4">
	<PaperPlanCard paper={paper} plan={data.plan} examTarget={data.examTarget} />
</div>

<section class="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-label="Paper modes">
	<div class="rounded-3xl border border-amber/35 bg-amber-soft/20 p-5 shadow-sm">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">Exam simulation</p>
		<h2 class="mt-1 font-serif text-2xl text-ink">Take the real test</h2>
		<p class="mt-2 text-sm leading-relaxed text-ink-soft">
			All 40 questions in one sitting. Three hours, no hints, no feedback until you submit.
			Leaving the page does not pause the timer.
		</p>
		{#if data.active}
			<a
				href={`/papers/${paper.id}/test/${data.active.id}`}
				class="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-amber px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-amber/20 transition hover:bg-amber/90"
			>
				{data.active.expired ? 'Finish expired test' : `Resume test · ${activeMinutes} min left`}
			</a>
		{:else}
			<a
				href={`/papers/${paper.id}/test`}
				class="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-amber px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-amber/20 transition hover:bg-amber/90"
			>
				Begin the real test
			</a>
		{/if}
	</div>

	<div class="rounded-3xl border border-teal/30 bg-teal-soft/20 p-5 shadow-sm">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-teal">Calm practice</p>
		<h2 class="mt-1 font-serif text-2xl text-ink">Practice the paper</h2>
		<p class="mt-2 text-sm leading-relaxed text-ink-soft">
			Work through the official order. Each card opens straight at the first ladder question,
			with the Door kept aside until you want the refresher. Nothing is timed.
		</p>
		<a
			href={`/papers/${paper.id}/practice`}
			class="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-teal px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
		>
			Choose a question
		</a>
	</div>

	<div class="rounded-3xl border border-sand bg-card/75 p-5 shadow-sm">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Progress report</p>
		<h2 class="mt-1 font-serif text-2xl text-ink">See the whole paper</h2>
		<p class="mt-2 text-sm leading-relaxed text-ink-soft">
			A chart and table of solved, attempted, and untouched questions by subject. No scrolling
			through the question list to find the gaps.
		</p>
		<div class="mt-3 flex flex-wrap gap-1.5 text-[0.65rem] tabular-nums text-ink-soft">
			<span class="rounded-full bg-teal-soft/40 px-2.5 py-1">{clearedCount} solved</span>
			<span class="rounded-full bg-amber-soft/35 px-2.5 py-1">{attemptedCount} attempted</span>
			<span class="rounded-full bg-sand/60 px-2.5 py-1">{untouchedCount} untouched</span>
		</div>
		<a
			href={`/papers/${paper.id}/report`}
			class="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-sand-deep bg-paper px-5 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
		>
			Open the report
		</a>
	</div>
</section>

<section class="mt-6 rounded-2xl border border-sand bg-card/70 p-4 shadow-sm">
	<h2 class="font-serif text-xl text-ink">How the paper is marked</h2>
	<div class="mt-3 grid gap-2 sm:grid-cols-2">
		{#each paper.sections as section (section.id)}
			<div class="rounded-xl border border-sand bg-paper/60 p-3 text-xs leading-relaxed text-ink-soft">
				<p class="font-semibold text-ink">{section.label} · Q{section.from}–Q{section.to}</p>
				<p class="mt-1">
					{#if section.format === 'true_false'}
						+{section.marksCorrect} for each correct assertion, −{Math.abs(section.marksIncorrect)} for each missed assertion, 0 if blank.
					{:else}
						+{section.marksCorrect} for a complete correct answer, 0 otherwise.
					{/if}
				</p>
				<p class="mt-1 text-ink-faint">Maximum {section.maxMarks} marks.</p>
			</div>
		{/each}
	</div>
	<p class="mt-3 text-xs leading-relaxed text-ink-faint">
		M-Score = m1 + m2 + d1 + d2 (maximum {paper.maxMScore}). D-Score = m1 + m2 + 1.5 × (d1 + d2)
		(maximum {paper.maxDScore}).
	</p>
</section>

{#if data.attempts.length > 0}
	<section class="mt-6" aria-labelledby="attempts-heading">
		<div class="flex flex-wrap items-end justify-between gap-2">
			<h2 id="attempts-heading" class="font-serif text-xl text-ink">Recent test attempts</h2>
			<a
				href={`/papers/${paper.id}/report`}
				class="text-xs font-semibold text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
			>
				Open report →
			</a>
		</div>
		<div class="mt-3 grid gap-2">
			{#each data.attempts as attempt (attempt.id)}
				<a
					href={`/papers/${paper.id}/result/${attempt.id}`}
					class="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-card/70 px-4 py-3 text-sm text-ink-soft transition hover:border-teal/45 hover:bg-teal-soft/15"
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
