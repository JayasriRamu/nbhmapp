<script lang="ts">
	import Icon from './Icon.svelte';
	import PaperReadinessCard from './PaperReadinessCard.svelte';
	import type { ExamCycle } from '#lib/exam-cycle';
	import {
		PAPER_PLAN_PACES,
		planCheckLabel,
		planQuestionHref,
		paperPlanPaceCount,
		paperPlanPaceLabel,
		paperPlanSubjectLabel,
		type PaperPlanPace,
		type PaperPlanSummary
	} from '#lib/paper-plan';

	let {
		paper,
		plan,
		examTarget
	}: {
		paper: { id: string; shortTitle: string; exam?: string; year?: number };
		plan: PaperPlanSummary | null;
		examTarget: ExamCycle;
	} = $props();

	const dayOptions = [3, 7, 14, 30];
	let days = $state(14);
	let customDays = $state('');
	let pace = $state<PaperPlanPace>('steady');

	const effectiveDays = $derived(
		customDays.trim()
			? Math.max(1, Math.min(60, Math.trunc(Number(customDays) || 14)))
			: days
	);
	const directHref = $derived(
		`/papers/${paper.id}/prepare?days=${effectiveDays}&pace=${pace}`
	);
	const progress = $derived(
		plan && plan.plan.sessions.length > 0
			? Math.round((plan.completedSessions.length / plan.plan.sessions.length) * 100)
			: 0
	);
	const next = $derived(plan?.nextSession ?? null);
	const nextHref = $derived.by(() => {
		if (!plan || !next) return `/papers/${paper.id}/prepare`;
		const first = next.questions[0];
		if (first) return planQuestionHref(paper.id, first);
		if (next.kind === 'test') return `/papers/${paper.id}/test`;
		return `/papers/${paper.id}/prepare`;
	});
	const checkChips = $derived(
		plan?.plan.checks.filter((check) => check.outcome !== 'already-complete') ?? []
	);

	function tone(outcome: string): string {
		if (outcome === 'solid') return 'border-teal/35 bg-teal-soft/30 text-teal';
		if (outcome === 'gentle' || outcome === 'almost')
			return 'border-amber/40 bg-amber-soft/30 text-amber-ink';
		return 'border-sand-deep bg-paper text-ink-soft';
	}
</script>

{#if !plan}
	<section
		class="rounded-3xl border border-sand bg-card/85 p-4 shadow-sm sm:p-5"
		aria-labelledby="paper-plan-invite"
	>
		<div class="flex flex-wrap items-start justify-between gap-3">
			<div class="max-w-xl">
				<div class="flex flex-wrap items-center gap-2">
					<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">Paper plan</p>
					<span class="rounded-full border border-teal/30 bg-teal-soft/25 px-2.5 py-1 text-[0.62rem] font-semibold text-teal">
						{examTarget.label} · {examTarget.monthLabel}
					</span>
				</div>
				<h2 id="paper-plan-invite" class="mt-1 font-serif text-xl text-ink sm:text-2xl">
					Preparing for {examTarget.label}?
				</h2>
				<p class="mt-1 text-sm leading-relaxed text-ink-soft">
					Expected in {examTarget.monthLabel}. We’ll use the latest full paper,
					<span class="font-medium text-ink">{paper.shortTitle}</span>, as your practice map and
					build a steady path with a gentler start for anything that is not solid yet.
				</p>
			</div>
			<span class="rounded-full border border-sand-deep bg-paper/70 px-3 py-1.5 text-xs text-ink-soft">
				No streaks
			</span>
		</div>

		<div class="mt-4 grid gap-4 sm:grid-cols-2">
			<fieldset>
				<legend class="text-[0.62rem] uppercase tracking-[0.16em] text-ink-faint">
					How many days?
				</legend>
				<div class="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Study days">
					{#each dayOptions as option (option)}
						<button
							type="button"
							onclick={() => {
								days = option;
								customDays = '';
							}}
							aria-pressed={!customDays.trim() && days === option}
							class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums transition {!customDays.trim() &&
							days === option
								? 'border-teal bg-teal text-paper'
								: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
						>
							{option}
						</button>
					{/each}
					<label class="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sand bg-paper/70 px-3 text-xs font-semibold text-ink-soft">
						<span class="text-ink-faint">Custom</span>
						<input
							type="number"
							min="1"
							max="60"
							inputmode="numeric"
							placeholder="14"
							bind:value={customDays}
							class="w-12 bg-transparent text-ink outline-none placeholder:text-ink-faint/60"
						/>
					</label>
				</div>
			</fieldset>

			<fieldset>
				<legend class="text-[0.62rem] uppercase tracking-[0.16em] text-ink-faint">
					How much on a study day?
				</legend>
				<div class="mt-2 grid gap-1.5" role="group" aria-label="Study pace">
					{#each PAPER_PLAN_PACES as option (option.key)}
						<button
							type="button"
							onclick={() => (pace = option.key)}
							aria-pressed={pace === option.key}
							class="flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition {pace ===
							option.key
								? 'border-teal bg-teal-soft/30 text-ink'
								: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
						>
							<span class="font-semibold">{option.label}</span>
							<span class="text-ink-faint">{option.note}</span>
						</button>
					{/each}
				</div>
			</fieldset>
		</div>

		<a
			href={directHref}
			class="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 sm:w-auto"
		>
			Choose strong topics
			<Icon name="arrow-right" size={16} />
		</a>
		<a
			href={`/papers/${paper.id}`}
			class="ml-0 mt-2 inline-flex min-h-11 items-center px-2 text-xs text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink sm:ml-2"
		>
			See the paper first
		</a>
	</section>
{:else}
	<section
		class="rounded-3xl border border-teal/30 bg-teal-soft/15 p-4 shadow-sm sm:p-5"
		aria-labelledby="paper-plan-next"
	>
		<div class="flex flex-wrap items-start justify-between gap-3">
			<div class="min-w-0">
				<div class="flex flex-wrap items-center gap-2">
					<p class="text-[0.62rem] uppercase tracking-[0.18em] text-teal">Your paper plan</p>
					<span class="rounded-full border border-teal/30 bg-paper/70 px-2.5 py-1 text-[0.62rem] font-semibold text-teal">
						Target · {examTarget.label} · {examTarget.monthLabel}
					</span>
				</div>
				<h2 id="paper-plan-next" class="mt-1 font-serif text-xl text-ink sm:text-2xl">
					{#if next}
						Session {next.index} of {plan.plan.sessions.length}
					{:else}
						Plan complete
					{/if}
				</h2>
				<p class="mt-1 text-sm leading-relaxed text-ink-soft">
					{plan.plan.days} days · {paperPlanPaceCount(plan.plan.pace)} question{paperPlanPaceCount(
						plan.plan.pace
					) === 1
						? ''
						: 's'} on a study day · practice paper {plan.plan.paperShortTitle}
				</p>
			</div>
			<span
				class="rounded-full border border-teal/30 bg-paper/70 px-3 py-1.5 text-xs font-semibold tabular-nums text-teal"
			>
				{plan.completedSessions.length}/{plan.plan.sessions.length} done
			</span>
		</div>

		<div
			class="mt-3 h-2 overflow-hidden rounded-full bg-sand/80"
			role="progressbar"
			aria-label="Paper plan progress"
			aria-valuemin="0"
			aria-valuemax="100"
			aria-valuenow={progress}
		>
			<div class="h-full rounded-full bg-teal transition-[width] duration-500" style={`width: ${progress}%`}></div>
		</div>

		{#if plan.plan.readiness}
			<div class="mt-3">
				<PaperReadinessCard readiness={plan.plan.readiness} paperId={paper.id} compact />
			</div>
		{/if}

		{#if next}
			<div class="mt-4 rounded-2xl border border-sand bg-paper/75 p-3">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<p class="font-serif text-lg text-ink">{next.title}</p>
					<span class="text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">
						{next.kind === 'test' ? 'Timed' : next.kind === 'light' ? 'Light' : paperPlanPaceLabel(plan.plan.pace)}
					</span>
				</div>
				{#if next.questions.length > 0}
					<ul class="mt-2 grid gap-1.5">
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
										{question.level === 1 ? 'Spark' : question.reason === 'keep-warm' ? 'Keep warm' : 'Open'}
									</span>
								</a>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="mt-2 text-xs leading-relaxed text-ink-soft">{next.note}</p>
				{/if}
				<p class="mt-2 text-[0.68rem] leading-relaxed text-ink-faint">{next.note}</p>
			</div>
		{:else}
			<div class="mt-4 rounded-2xl border border-teal/30 bg-paper/70 p-3 text-sm leading-relaxed text-ink-soft">
				The last session is done. Open the report, or sit the full paper when you feel ready.
			</div>
		{/if}

		{#if checkChips.length > 0}
			<div class="mt-3 flex flex-wrap gap-1.5">
				{#each checkChips as check (check.topic)}
					<span class="rounded-full border px-2.5 py-1 text-[0.62rem] font-semibold {tone(check.outcome)}">
						{paperPlanSubjectLabel(check.topic)} · {planCheckLabel(check.outcome)}
					</span>
				{/each}
			</div>
		{/if}

		<div class="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
			{#if next}
				<a
					href={nextHref}
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
				>
					{next.kind === 'test' ? 'Open the real test' : next.questions.length > 0 ? 'Start this session' : 'Take the light day'}
					<Icon name="arrow-right" size={16} />
				</a>
			{:else}
				<a
					href={`/papers/${paper.id}/test`}
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-amber/20 transition hover:bg-amber/90"
				>
					Take the real test
				</a>
			{/if}
			<a
				href={`/papers/${paper.id}/prepare`}
				class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
			>
				Open the full plan
			</a>
		</div>
	</section>
{/if}
