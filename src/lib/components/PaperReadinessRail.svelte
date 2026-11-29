<script lang="ts">
	import type { PaperReadiness, PaperReadinessSuggestion } from '#lib/paper-readiness';

	let {
		readiness,
		paperId,
		targetValue,
		onTargetInput,
		onTargetBlur,
		variant = 'rail'
	}: {
		readiness: PaperReadiness;
		paperId: string;
		targetValue: string;
		onTargetInput?: (value: string) => void;
		onTargetBlur?: () => void;
		variant?: 'rail' | 'sheet';
	} = $props();

	const percent = $derived(
		readiness.targetMScore > 0
			? Math.min(100, Math.max(0, (readiness.projectedMScore / readiness.targetMScore) * 100))
			: 0
	);
	const gapLabel = $derived(readiness.onTrack ? 'On track' : `Short by ${readiness.gap}`);
	const confidenceLabel = $derived(
		readiness.confidence === 'high'
			? 'Good evidence'
			: readiness.confidence === 'medium'
				? 'Some evidence'
				: 'A light estimate'
	);
	const suggestions = $derived(
		variant === 'rail' ? readiness.suggestions.slice(0, 2) : readiness.suggestions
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

<section
	class="rounded-3xl border border-sand bg-card/90 p-4 shadow-sm"
	aria-labelledby={`readiness-${variant}-title`}
>
	<div class="flex items-start justify-between gap-2">
		<div>
			<p class="text-[0.6rem] uppercase tracking-[0.18em] text-amber-ink">Pass-score readiness</p>
			<h2 id={`readiness-${variant}-title`} class="mt-1 font-serif text-2xl leading-none text-ink">
				{readiness.projectedMScore}
				<span class="font-sans text-sm font-normal text-ink-faint">/ {readiness.targetMScore}</span>
			</h2>
		</div>
		<span
			class="rounded-full border px-2 py-1 text-[0.58rem] font-semibold {readiness.onTrack
				? 'border-teal/35 bg-teal-soft/30 text-teal'
				: 'border-amber/40 bg-amber-soft/30 text-amber-ink'}"
		>
			{gapLabel}
		</span>
	</div>

	<div
		class="mt-2.5 h-1.5 overflow-hidden rounded-full bg-sand/80"
		role="progressbar"
		aria-label="Estimated M-Score against the target"
		aria-valuemin="0"
		aria-valuemax="100"
		aria-valuenow={Math.round(percent)}
	>
		<div class="h-full rounded-full bg-teal transition-[width]" style={`width: ${percent}%`}></div>
	</div>

	<p class="mt-2 text-[0.68rem] leading-relaxed text-ink-faint">
		Strong topics <strong class="text-ink-soft">{readiness.selectedProjectedMScore}</strong>
		· Whole paper <strong class="text-ink-soft">{readiness.projectedMScore}</strong>
		· D <strong class="text-ink-soft">{readiness.projectedDScore}</strong>
	</p>

	{#if readiness.selectedTopicCount > 0}
		<p
			class="mt-1 text-[0.68rem] leading-relaxed {readiness.selectedOnTrack
				? 'text-teal'
				: 'text-amber-ink'}"
		>
			{#if readiness.selectedOnTrack}
				Your strong topics alone cover the target.
			{:else}
				Strong topics cover {readiness.selectedProjectedMScore} of {readiness.targetMScore}; the
				plan adds the rest.
			{/if}
		</p>
	{/if}

	<label
		class="mt-3 flex min-h-11 items-center justify-between gap-2 rounded-xl border border-sand bg-paper/65 px-3 text-xs font-semibold text-ink-soft"
	>
		<span>Target M-Score</span>
		<span class="flex items-center gap-2">
			<input
				type="number"
				min="0"
				max="160"
				inputmode="numeric"
				value={targetValue}
				oninput={(event) => onTargetInput?.(event.currentTarget.value)}
				onblur={() => onTargetBlur?.()}
				class="w-14 bg-transparent text-right text-ink outline-none"
			/>
			<span class="text-[0.58rem] font-normal text-ink-faint">/ 160</span>
		</span>
	</label>
	<p class="mt-1 text-[0.58rem] leading-relaxed text-ink-faint">
		The default 64 is 40% of 160. This is your own target, not an official cutoff.
	</p>

	{#if suggestions.length > 0}
		<div class="mt-3">
			<p class="text-[0.58rem] uppercase tracking-[0.14em] text-ink-faint">
				Where the ladder helps
			</p>
			<ul class="mt-1.5 grid gap-1">
				{#each suggestions as suggestion (suggestion.topic)}
					<li>
						<a
							href={suggestionHref(suggestion)}
							class="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-sand bg-paper/65 px-2.5 py-1.5 text-xs text-ink-soft transition hover:border-teal/45 hover:bg-teal-soft/15 hover:text-ink"
						>
							<span class="min-w-0">
								<span class="font-semibold text-ink">Q{suggestion.questionNumber}</span>
								<span class="ml-1">{suggestion.label}</span>
							</span>
							<span
								class="shrink-0 rounded-full border border-teal/30 bg-teal-soft/20 px-2 py-0.5 text-[0.56rem] font-semibold text-teal"
							>
								{stepLabel(suggestion.level)}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{/if}

	<p class="mt-3 text-[0.6rem] leading-relaxed text-ink-faint">
		{confidenceLabel}. Positive-mark ceiling; negative marking is not modelled.
	</p>
</section>
