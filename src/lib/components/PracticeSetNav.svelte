<script lang="ts">
	import type { PracticeSetNavigation } from '#lib/practice-pool';

	let {
		set,
		variant = 'inline'
	}: {
		set: PracticeSetNavigation;
		variant?: 'inline' | 'floating';
	} = $props();

	function questionHref(problemId: string): string {
		return `/problem/${problemId}?entry=practice&set=${set.id}`;
	}
</script>

{#if variant === 'inline'}
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div class="flex min-w-0 flex-wrap items-center gap-1.5">
			<a
				href={`/practice/sets/${set.id}`}
				class="inline-flex min-h-11 items-center text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 transition hover:text-ink"
			>
				← {set.title}
			</a>
			{#if set.currentPosition !== null}
				<span
					class="rounded-full border border-sand-deep bg-paper px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint"
				>
					{set.currentPosition} of {set.total}
				</span>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			{#if set.previous}
				<a
					href={questionHref(set.previous.problemId)}
					aria-label={`Previous question, ${set.previous.position} of ${set.total}`}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
				>
					← {set.previous.position}
				</a>
			{/if}
			{#if set.next}
				<a
					href={questionHref(set.next.problemId)}
					aria-label={`Next question, ${set.next.position} of ${set.total}`}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
				>
					{set.next.position} →
				</a>
			{/if}
			<a
				href={`/practice/sets/${set.id}`}
				class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
			>
				Set map →
			</a>
		</div>
	</div>
{:else}
	<div
		class="pointer-events-none fixed inset-x-3 bottom-3 z-40 flex justify-center sm:inset-x-auto sm:bottom-5 sm:right-5"
	>
		<nav
			class="pointer-events-auto flex w-full max-w-md items-center gap-1 rounded-full border border-sand bg-paper/95 p-1 shadow-[0_12px_40px_-12px_rgba(17,24,39,0.35)] backdrop-blur sm:w-auto"
			aria-label="Practice set navigation"
		>
			{#if set.previous}
				<a
					href={questionHref(set.previous.problemId)}
					aria-label={`Previous question, ${set.previous.position} of ${set.total}`}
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

			<a
				href={`/practice/sets/${set.id}`}
				class="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-soft transition hover:bg-card hover:text-ink sm:flex-none"
			>
				<span class="truncate">{set.currentPosition !== null ? `${set.currentPosition} / ${set.total}` : 'Set'}</span>
			</a>

			{#if set.next}
				<a
					href={questionHref(set.next.problemId)}
					aria-label={`Next question, ${set.next.position} of ${set.total}`}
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
				href={`/practice/sets/${set.id}`}
				class="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-teal px-3 text-xs font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
			>
				Set
			</a>
		</nav>
	</div>
{/if}
