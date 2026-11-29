<script lang="ts">
	import type { PaperPracticeNavigation } from '#lib/papers';
	import Icon from './Icon.svelte';
	import QuestionOctagon from './QuestionOctagon.svelte';

	let {
		paper,
		variant = 'inline'
	}: {
		paper: PaperPracticeNavigation;
		variant?: 'inline' | 'floating';
	} = $props();

	function questionHref(problemId: string): string {
		return `/problem/${problemId}?entry=practice&paper=${paper.id}`;
	}
</script>

{#if variant === 'inline'}
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div class="flex min-w-0 flex-wrap items-center gap-1.5">
			<a
				href={`/papers/${paper.id}/practice`}
				class="inline-flex min-h-11 items-center text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 transition hover:text-ink"
			>
				← {paper.shortTitle} map
			</a>
			{#if paper.currentNumber !== null}
				<span
					class="rounded-full border border-sand-deep bg-paper px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint"
				>
					Q{paper.currentNumber} of {paper.total}
				</span>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			{#if paper.previous}
				<a
					href={questionHref(paper.previous.problemId)}
					aria-label={`Previous question, Q${paper.previous.number}`}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
				>
					← Q{paper.previous.number}
				</a>
			{/if}
			{#if paper.next}
				<a
					href={questionHref(paper.next.problemId)}
					aria-label={`Next question, Q${paper.next.number}`}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
				>
					Q{paper.next.number} →
				</a>
			{/if}
			<a
				href={`/papers/${paper.id}/report`}
				class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
			>
				<span class="hidden sm:inline">Finish practice · </span>Report →
			</a>
		</div>
	</div>
{:else}
	<div
		class="pointer-events-none fixed inset-x-3 bottom-3 z-40 flex justify-center sm:inset-x-auto sm:bottom-5 sm:right-5"
	>
		<nav
			class="pointer-events-auto relative flex w-full max-w-md items-center gap-1 rounded-full border border-sand bg-paper/95 p-1 shadow-[0_12px_40px_-12px_rgba(17,24,39,0.35)] backdrop-blur sm:w-auto"
			aria-label="Practice paper navigation"
		>
			{#if paper.previous}
				<a
					href={questionHref(paper.previous.problemId)}
					aria-label={`Previous question, Q${paper.previous.number}`}
					class="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-card hover:text-ink"
				>
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="m14 6-6 6 6 6" />
					</svg>
				</a>
			{:else}
				<span class="grid min-h-11 min-w-11 shrink-0 place-items-center text-ink-faint/35" aria-hidden="true">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
						<path d="m14 6-6 6 6 6" />
					</svg>
				</span>
			{/if}

			<details class="min-w-0 flex-1 sm:flex-none">
				<summary
					class="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-soft transition hover:bg-card hover:text-ink [&::-webkit-details-marker]:hidden"
				>
					<Icon name="papers" size={16} />
					<span class="truncate">
						{paper.currentNumber !== null ? `Q${paper.currentNumber} / ${paper.total}` : 'Questions'}
					</span>
					<svg
						class="shrink-0 text-ink-faint"
						width="14"
						height="14"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="m6 14 6-6 6 6" />
					</svg>
				</summary>

				<div
					class="absolute bottom-full right-0 z-50 mb-2 w-[min(90vw,22rem)] rounded-2xl border border-sand bg-card p-3 shadow-[0_24px_70px_-18px_rgba(17,24,39,0.45)]"
				>
					<div class="flex items-start justify-between gap-2">
						<div>
							<p class="text-[0.6rem] uppercase tracking-[0.16em] text-amber-ink">Practice map</p>
							<p class="mt-0.5 text-xs text-ink-faint">{paper.shortTitle} · {paper.total} questions</p>
						</div>
						<a
							href={`/papers/${paper.id}/practice`}
							class="inline-flex min-h-11 items-center text-xs font-semibold text-teal underline decoration-teal/35 underline-offset-4"
						>
							Full map →
						</a>
					</div>

					<div class="mt-3">
						<QuestionOctagon
							questions={paper.questions}
							paperId={paper.id}
							currentNumber={paper.currentNumber}
							compact
						/>
					</div>
					<p class="mt-2 text-center text-[0.66rem] leading-relaxed text-ink-faint">
						Tap a corner number or use the page buttons. Your ladder progress is kept.
					</p>
				</div>
			</details>

			{#if paper.next}
				<a
					href={questionHref(paper.next.problemId)}
					aria-label={`Next question, Q${paper.next.number}`}
					class="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-card hover:text-ink"
				>
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="m10 6 6 6-6 6" />
					</svg>
				</a>
			{:else}
				<span class="grid min-h-11 min-w-11 shrink-0 place-items-center text-ink-faint/35" aria-hidden="true">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
						<path d="m10 6 6 6-6 6" />
					</svg>
				</span>
			{/if}

			<span class="mx-0.5 h-6 w-px shrink-0 bg-sand"></span>

			<a
				href={`/papers/${paper.id}/report`}
				aria-label="Finish practice and open the report"
				class="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-teal px-3 text-xs font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
			>
				Report
			</a>
		</nav>
	</div>
{/if}
