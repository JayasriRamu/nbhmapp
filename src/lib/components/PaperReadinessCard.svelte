<script lang="ts">
	import type { PaperReadiness, PaperReadinessSuggestion } from '#lib/paper-readiness';

	let {
		readiness,
		paperId,
		compact = false
	}: {
		readiness: PaperReadiness;
		paperId: string;
		compact?: boolean;
	} = $props();

	const percent = $derived(
		readiness.targetMScore > 0
			? Math.min(100, Math.max(0, (readiness.projectedMScore / readiness.targetMScore) * 100))
			: 0
	);
	const confidenceLabel = $derived(
		readiness.confidence === 'high'
			? 'Good evidence'
			: readiness.confidence === 'medium'
				? 'Some evidence'
				: 'A light estimate'
	);
	const gapLabel = $derived(readiness.onTrack ? 'On track' : `Short by ${readiness.gap}`);
	const headline = $derived(
		readiness.onTrack
			? 'This path can reach your target.'
			: `A few ladder steps close about ${readiness.gap} marks.`
	);

	function suggestionHref(suggestion: PaperReadinessSuggestion): string {
		return `/problem/${suggestion.problemId}?entry=practice&paper=${paperId}&level=${suggestion.level}`;
	}

	function stepLabel(level: number): string {
		if (level === 1) return 'Spark';
		if (level === 2) return 'Concept';
		if (level === 3) return 'Technique';
		return 'Masterstroke';
	}
</script>

{#if compact}
	<div
		class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3 py-2 {readiness.onTrack
			? 'border-teal/30 bg-teal-soft/20'
			: 'border-amber/35 bg-amber-soft/20'}"
	>
		<span class="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
			<span
				class="rounded-full border px-2 py-0.5 font-semibold {readiness.onTrack
					? 'border-teal/35 bg-teal-soft/30 text-teal'
					: 'border-amber/40 bg-amber-soft/30 text-amber-ink'}"
			>
				{gapLabel}
			</span>
			<span class="tabular-nums">
				{readiness.projectedMScore} / {readiness.targetMScore} target M-Score
			</span>
			<span class="text-ink-faint">· {confidenceLabel}</span>
		</span>
		<a
			href={`/papers/${paperId}/prepare`}
			class="inline-flex min-h-11 items-center text-xs font-semibold text-teal underline decoration-teal/35 underline-offset-4 hover:text-ink"
		>
			See the readiness plan
		</a>
	</div>
{:else}
	<section
		class="rounded-3xl border border-sand bg-card/70 p-4 shadow-sm sm:p-5"
		aria-labelledby="readiness-heading"
	>
		<div class="flex flex-wrap items-start justify-between gap-2">
			<div>
				<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Pass-score readiness</p>
				<h2 id="readiness-heading" class="mt-1 font-serif text-xl text-ink sm:text-2xl">
					{headline}
				</h2>
			</div>
			<span class="rounded-full border border-sand-deep bg-paper/70 px-2.5 py-1 text-[0.62rem] font-semibold text-ink-soft">
				{confidenceLabel}
			</span>
		</div>

		<div class="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
			<div>
				<div class="flex flex-wrap items-baseline gap-2">
					<p class="font-serif text-3xl tabular-nums leading-none text-ink">
						{readiness.projectedMScore}
					</p>
					<p class="text-sm text-ink-faint">
						/ {readiness.targetMScore} target M-Score
					</p>
				</div>
				<div
					class="mt-3 h-2 overflow-hidden rounded-full bg-sand/80"
					role="progressbar"
					aria-label="Estimated M-Score against the target"
					aria-valuemin="0"
					aria-valuemax="100"
					aria-valuenow={Math.round(percent)}
				>
					<div
						class="h-full rounded-full bg-teal transition-[width] duration-500"
						style={`width: ${percent}%`}
					></div>
				</div>
				<p class="mt-2 text-xs leading-relaxed text-ink-faint">
					Strong topics alone:
					<strong class="text-ink-soft">{readiness.selectedProjectedMScore}</strong>
					· Whole paper with this plan:
					<strong class="text-ink-soft">{readiness.projectedMScore}</strong>
					· D-Score estimate:
					<strong class="text-ink-soft">{readiness.projectedDScore}</strong>
				</p>
				{#if readiness.selectedTopicCount > 0}
					<p
						class="mt-1 text-xs leading-relaxed {readiness.selectedOnTrack
							? 'text-teal'
							: 'text-amber-ink'}"
					>
						{#if readiness.selectedOnTrack}
							Your strong topics alone already cover the target.
						{:else}
							Your strong topics alone cover {readiness.selectedProjectedMScore} of the target;
							the plan adds the rest through focus topics.
						{/if}
					</p>
				{/if}
			</div>
			<div
				class="flex flex-col justify-center rounded-2xl border px-4 py-3 {readiness.onTrack
					? 'border-teal/30 bg-teal-soft/20'
					: 'border-amber/35 bg-amber-soft/20'}"
			>
				<p
					class="font-serif text-lg {readiness.onTrack ? 'text-teal' : 'text-amber-ink'}"
				>
					{gapLabel}
				</p>
				<p class="text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">
					of {readiness.targetMScore}
				</p>
			</div>
		</div>

		{#if readiness.suggestions.length > 0}
			<div class="mt-4">
				<p class="text-[0.62rem] uppercase tracking-[0.16em] text-ink-faint">
					Where the ladder helps most
				</p>
				<ul class="mt-2 grid gap-1.5">
					{#each readiness.suggestions as suggestion (suggestion.topic)}
						<li>
							<a
								href={suggestionHref(suggestion)}
								class="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-sand bg-paper/65 px-3 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:bg-teal-soft/15 hover:text-ink"
							>
								<span class="min-w-0">
									<span class="font-semibold text-ink">Q{suggestion.questionNumber}</span>
									<span class="ml-1">{suggestion.label}</span>
									<span class="mt-0.5 block text-xs leading-relaxed text-ink-faint">
										{suggestion.note}
									</span>
								</span>
								<span class="shrink-0 rounded-full border border-teal/30 bg-teal-soft/20 px-2 py-0.5 text-[0.6rem] font-semibold text-teal">
									{stepLabel(suggestion.level)}
								</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		<p class="mt-3 text-[0.68rem] leading-relaxed text-ink-faint">
			An estimate from your pulse check and ladder progress, not an official NBHM cutoff. It uses
			the positive-mark ceiling and does not model negative marking.
		</p>
	</section>
{/if}
