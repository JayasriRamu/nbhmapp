<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import Icon from './Icon.svelte';
	import PaperReadinessCard from './PaperReadinessCard.svelte';
	import PlanSessionTabs from './PlanSessionTabs.svelte';
	import type { ExamCycle } from '#lib/exam-cycle';
	import {
		planCheckLabel,
		planQuestionHref,
		paperPlanPaceCount,
		paperPlanPaceLabel,
		paperPlanSubjectLabel,
		type PaperPlanCheckOutcome,
		type PaperPlanSession,
		type PaperPlanSummary
	} from '#lib/paper-plan';

	let {
		paper,
		plan,
		examTarget
	}: {
		paper: { id: string; shortTitle: string };
		plan: PaperPlanSummary;
		examTarget: ExamCycle;
	} = $props();

	let dialog = $state<HTMLDialogElement | null>(null);
	let marking = $state<number | null>(null);
	let deleting = $state(false);
	let trouble = $state('');

	const completed = $derived(new Set(plan.completedSessions));
	const progress = $derived(
		plan.plan.sessions.length === 0
			? 0
			: Math.round((plan.completedSessions.length / plan.plan.sessions.length) * 100)
	);
	const next = $derived(plan.nextSession);
	const nextHref = $derived.by(() => {
		if (!next) return `/papers/${paper.id}/report`;
		const first = next.questions[0];
		if (first) return planQuestionHref(paper.id, first);
		if (next.kind === 'test') return `/papers/${paper.id}/test`;
		return '#sessions';
	});
	const initialSessionTab = $derived.by(() => {
		if (!next) return Math.max(0, plan.plan.sessions.length - 1);
		return Math.max(
			0,
			plan.plan.sessions.findIndex((session) => session.index === next.index)
		);
	});

	function isComplete(session: PaperPlanSession): boolean {
		return completed.has(session.index);
	}

	function outcomeTone(outcome: PaperPlanCheckOutcome): string {
		if (outcome === 'solid') return 'border-teal/35 bg-teal-soft/30 text-teal';
		if (outcome === 'almost' || outcome === 'gentle')
			return 'border-amber/40 bg-amber-soft/30 text-amber-ink';
		return 'border-sand-deep bg-paper text-ink-soft';
	}

	async function toggleSession(session: PaperPlanSession) {
		marking = session.index;
		trouble = '';
		try {
			const response = await fetch(`/api/papers/${paper.id}/plan/complete`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					sessionIndex: session.index,
					completed: !isComplete(session)
				})
			});
			const data = (await response.json()) as { message?: string };
			if (!response.ok) throw new Error(data.message || 'That session could not be marked.');
			await invalidateAll();
		} catch (err) {
			trouble = (err as Error).message;
		} finally {
			marking = null;
		}
	}

	function openStartOver() {
		dialog?.showModal();
	}

	function closeStartOver() {
		dialog?.close();
	}

	async function startOver() {
		deleting = true;
		trouble = '';
		try {
			const response = await fetch(`/api/papers/${paper.id}/plan`, { method: 'DELETE' });
			const data = (await response.json()) as { message?: string };
			if (!response.ok) throw new Error(data.message || 'The plan could not be cleared.');
			closeStartOver();
			await invalidateAll();
		} catch (err) {
			trouble = (err as Error).message;
		} finally {
			deleting = false;
		}
	}
</script>

<div class="mx-auto max-w-3xl">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<a
			href={`/papers/${paper.id}`}
			class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
		>
			← {paper.shortTitle}
		</a>
		<button
			type="button"
			onclick={openStartOver}
			class="inline-flex min-h-11 items-center text-xs font-semibold text-ink-faint underline decoration-sand-deep underline-offset-4 transition hover:text-ink"
		>
			Start over
		</button>
	</div>

	<section class="mt-4 rounded-3xl border border-teal/25 bg-teal-soft/15 p-4 shadow-sm sm:p-6">
		<div class="flex flex-wrap items-start justify-between gap-3">
			<div>
				<div class="flex flex-wrap items-center gap-2">
					<p class="text-[0.68rem] uppercase tracking-[0.22em] text-teal">Your paper plan</p>
					<span class="rounded-full border border-teal/30 bg-paper/70 px-2.5 py-1 text-[0.62rem] font-semibold text-teal">
						Target · {examTarget.label} · {examTarget.monthLabel}
					</span>
				</div>
				<h1 class="mt-2 font-serif text-3xl leading-tight text-ink sm:text-4xl">
					{plan.plan.days} days, one gentle step at a time.
				</h1>
				<p class="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
					Practice paper {paper.shortTitle} · {paperPlanPaceLabel(plan.plan.pace)} pace · {paperPlanPaceCount(
						plan.plan.pace
					)} question{paperPlanPaceCount(plan.plan.pace) === 1 ? '' : 's'} on a study day.
				</p>
			</div>
			<span
				class="rounded-full border border-teal/30 bg-paper/70 px-3 py-1.5 text-xs font-semibold tabular-nums text-teal"
			>
				{plan.completedSessions.length}/{plan.plan.sessions.length} sessions
			</span>
		</div>

		<div
			class="mt-4 h-2 overflow-hidden rounded-full bg-sand/80"
			role="progressbar"
			aria-label="Plan progress"
			aria-valuemin="0"
			aria-valuemax="100"
			aria-valuenow={progress}
		>
			<div class="h-full rounded-full bg-teal transition-[width] duration-500" style={`width: ${progress}%`}></div>
		</div>

		{#if plan.plan.readiness}
			<div class="mt-4">
				<PaperReadinessCard readiness={plan.plan.readiness} paperId={paper.id} />
			</div>
		{/if}

		{#if next}
			<div class="mt-5 rounded-2xl border border-sand bg-paper/75 p-4">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<p class="text-[0.62rem] uppercase tracking-[0.16em] text-amber-ink">
						Next session · {next.index} of {plan.plan.sessions.length}
					</p>
					<span class="text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">
						{next.kind === 'test' ? 'Timed test' : next.kind === 'light' ? 'Light day' : 'Study'}
					</span>
				</div>
				<h2 class="mt-1 font-serif text-2xl text-ink">{next.title}</h2>
				{#if next.questions.length > 0}
					<ul class="mt-3 grid gap-1.5">
						{#each next.questions as question (question.problemId)}
							<li>
								<a
									href={planQuestionHref(paper.id, question)}
									class="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-sand bg-card/75 px-3 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:bg-teal-soft/15 hover:text-ink"
								>
									<span class="min-w-0">
										<span class="font-semibold text-ink">Q{question.number}</span>
										<span class="ml-1 truncate">{question.title}</span>
									</span>
									<span class="shrink-0 text-[0.6rem] uppercase tracking-[0.1em] text-ink-faint">
										{question.reason === 'gentle-start'
											? 'Spark'
											: question.reason === 'keep-warm'
												? 'Keep warm'
												: 'Open'}
									</span>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
				<p class="mt-2 text-xs leading-relaxed text-ink-faint">{next.note}</p>
				<div class="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
					<a
						href={nextHref}
						class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
					>
						{next.kind === 'test'
							? 'Open the real test'
							: next.questions.length > 0
								? 'Start this session'
								: 'Take the light day'}
						<Icon name="arrow-right" size={16} />
					</a>
					<button
						type="button"
						onclick={() => toggleSession(next)}
						disabled={marking === next.index}
						class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink disabled:opacity-60"
					>
						<Icon name="check" size={16} />
						<span class="ml-1.5">{marking === next.index ? 'Marking…' : 'Mark session done'}</span>
					</button>
				</div>
			</div>
		{:else}
			<div class="mt-5 rounded-2xl border border-teal/30 bg-paper/75 p-4 text-sm leading-relaxed text-ink-soft">
				Every session is marked done. Open the paper report to see what changed, or sit the full
				test when you feel ready.
				<div class="mt-3 flex flex-wrap gap-2">
					<a
						href={`/papers/${paper.id}/report`}
						class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper"
					>
						Open the report
					</a>
					<a
						href={`/papers/${paper.id}/test`}
						class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm font-semibold text-ink-soft"
					>
						Take the real test
					</a>
				</div>
			</div>
		{/if}
	</section>

	{#if plan.plan.checks.length > 0}
		<section class="mt-4 rounded-2xl border border-sand bg-card/70 p-4" aria-labelledby="strong-topics">
			<div class="flex flex-wrap items-baseline justify-between gap-2">
				<h2 id="strong-topics" class="font-serif text-xl text-ink">Strong topics</h2>
				<span class="text-xs text-ink-faint">The rest of the paper is the focus</span>
			</div>
			<div class="mt-3 flex flex-wrap gap-1.5">
				{#each plan.plan.checks as check (check.topic)}
					<span class="rounded-full border px-2.5 py-1 text-[0.62rem] font-semibold {outcomeTone(check.outcome)}">
						{paperPlanSubjectLabel(check.topic)} · {planCheckLabel(check.outcome)}
					</span>
				{/each}
			</div>
		</section>
	{/if}

	{#if plan.plan.leftOpen > 0}
		<p class="mt-4 rounded-2xl border border-sand bg-paper/60 p-4 text-xs leading-relaxed text-ink-soft">
			<strong class="text-ink">{plan.plan.leftOpen}</strong> open question{plan.plan.leftOpen === 1 ? '' : 's'}
			did not fit in this plan. That is intentional: the plan protects the weak topics. The full map
			is still open whenever you want more.
			<a
				href={`/papers/${paper.id}/practice`}
				class="ml-1 font-semibold text-teal underline decoration-teal/35 underline-offset-4"
			>
				Open the question map.
			</a>
		</p>
	{/if}

	<section id="sessions" class="mt-5" aria-labelledby="plan-sessions">
		<div class="flex flex-wrap items-baseline justify-between gap-2">
			<h2 id="plan-sessions" class="font-serif text-2xl text-ink">The whole path</h2>
			<span class="text-xs text-ink-faint">Self-paced · sessions do not expire</span>
		</div>

		<PlanSessionTabs
			id="plan-sessions"
			sessions={plan.plan.sessions}
			initialIndex={initialSessionTab}
			label="Plan sessions"
		>
			{#snippet children(session)}
				{@const done = isComplete(session)}
				{@const current = next?.index === session.index}
				<article
					class="rounded-2xl border p-3 transition sm:p-4 {current
						? 'border-teal/40 bg-teal-soft/15'
						: done
							? 'border-teal/20 bg-paper/45'
							: 'border-sand bg-card/65'}"
				>
					<div class="flex flex-wrap items-start justify-between gap-2">
						<div class="min-w-0">
							<div class="flex flex-wrap items-center gap-2">
								<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
									Session {session.index}
								</p>
								{#if current}
									<span class="rounded-full bg-teal px-2 py-0.5 text-[0.56rem] uppercase tracking-[0.1em] text-paper">Next</span>
								{:else if done}
									<span class="rounded-full border border-teal/30 bg-teal-soft/25 px-2 py-0.5 text-[0.56rem] uppercase tracking-[0.1em] text-teal">Done</span>
								{/if}
							</div>
							<h3 class="mt-1 font-serif text-lg text-ink {done ? 'text-ink-soft' : ''}">
								{session.title}
							</h3>
						</div>
						<span class="text-[0.6rem] uppercase tracking-[0.1em] text-ink-faint">
							{session.kind === 'test'
								? 'Full test'
								: session.kind === 'light'
									? 'Light'
									: `${session.questions.length} question${session.questions.length === 1 ? '' : 's'}`}
						</span>
					</div>

					{#if session.questions.length > 0}
						<ul class="mt-3 grid gap-1.5">
							{#each session.questions as question (question.problemId)}
								<li>
									<a
										href={planQuestionHref(paper.id, question)}
										class="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-sand bg-paper/65 px-3 py-2 text-sm transition hover:border-teal/45 hover:text-ink {done
											? 'text-ink-faint'
											: 'text-ink-soft'}"
									>
										<span class="min-w-0">
											<span class="font-semibold {done ? 'text-ink-faint' : 'text-ink'}">Q{question.number}</span>
											<span class="ml-1 truncate">{question.title}</span>
										</span>
										<span class="shrink-0 text-[0.58rem] uppercase tracking-[0.1em] text-ink-faint">
											{question.reason === 'gentle-start'
												? 'Spark'
												: question.reason === 'keep-warm'
													? 'Keep warm'
													: 'Open'}
										</span>
									</a>
								</li>
							{/each}
						</ul>
					{:else if session.kind === 'test'}
						<a
							href={`/papers/${paper.id}/test`}
							class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-amber/40 bg-amber-soft/20 px-4 py-2 text-xs font-semibold text-amber-ink transition hover:bg-amber-soft/35"
						>
							Open the real test room
						</a>
					{/if}

					<p class="mt-2 text-[0.68rem] leading-relaxed text-ink-faint">{session.note}</p>

					<button
						type="button"
						onclick={() => toggleSession(session)}
						disabled={marking === session.index}
						class="mt-2 inline-flex min-h-11 items-center text-xs font-semibold {done
							? 'text-ink-faint'
							: 'text-teal'} underline decoration-sand-deep underline-offset-4 transition hover:text-ink disabled:opacity-60"
					>
						{done ? 'Undo this session' : 'Mark session done'}
					</button>
				</article>
			{/snippet}
		</PlanSessionTabs>
	</section>

	{#if trouble}
		<p class="mt-4 rounded-xl border border-amber/35 bg-amber-soft/25 p-3 text-xs text-amber-ink" role="status">
			{trouble}
		</p>
	{/if}
</div>

<dialog
	bind:this={dialog}
	class="paper-finish-dialog m-auto w-[min(92vw,32rem)] max-w-none overflow-hidden rounded-[1.75rem] border border-sand bg-card p-0 text-ink shadow-[0_30px_90px_-24px_rgba(17,24,39,0.6)]"
	aria-labelledby="start-over-title"
	aria-describedby="start-over-description"
	onclick={(event) => {
		if (event.target === dialog) closeStartOver();
	}}
>
	<div class="max-h-[calc(100dvh-1.5rem)] overflow-y-auto">
		<div class="h-1.5 bg-linear-to-r from-teal via-amber to-sand-deep"></div>
		<div class="relative p-5 sm:p-7">
			<button
				type="button"
				onclick={closeStartOver}
				disabled={deleting}
				aria-label="Keep this plan"
				class="absolute right-2 top-3 grid min-h-11 min-w-11 place-items-center rounded-full text-ink-faint transition hover:bg-paper-deep hover:text-ink disabled:opacity-50"
			>
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
					<path d="m6 6 12 12M18 6 6 18" />
				</svg>
			</button>

			<div class="flex items-start gap-3 pr-9">
				<span class="grid size-12 shrink-0 place-items-center rounded-2xl border border-amber/30 bg-amber-soft/35 text-amber-ink shadow-sm">
					<Icon name="reset" size={24} />
				</span>
				<div>
					<p class="text-[0.62rem] uppercase tracking-[0.2em] text-amber-ink">Start over</p>
					<h2 id="start-over-title" class="mt-1 font-serif text-2xl leading-tight text-ink">
						Draw a new plan?
					</h2>
				</div>
			</div>

			<p id="start-over-description" class="mt-4 text-sm leading-relaxed text-ink-soft">
				This clears the saved plan and its session checkmarks. Your ladder progress, attempts, and
				portfolio stay exactly as they are.
			</p>

			<div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<button
					type="button"
					onclick={closeStartOver}
					disabled={deleting}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-teal/45 hover:text-ink disabled:opacity-60"
				>
					Keep this plan
				</button>
				<button
					type="button"
					onclick={startOver}
					disabled={deleting}
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-amber/20 transition hover:bg-amber/90 disabled:cursor-wait disabled:opacity-60"
				>
					<Icon name="reset" size={16} />
					{deleting ? 'Clearing…' : 'Start over'}
				</button>
			</div>
		</div>
	</div>
</dialog>
