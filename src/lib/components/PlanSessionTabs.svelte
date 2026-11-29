<script lang="ts">
	import { onMount, tick, untrack, type Snippet } from 'svelte';
	import Icon from './Icon.svelte';
	import type { PaperPlanSession } from '#lib/paper-plan';

	let {
		id,
		sessions,
		initialIndex = 0,
		label = 'Plan sessions',
		children
	}: {
		id: string;
		sessions: PaperPlanSession[];
		initialIndex?: number;
		label?: string;
		children: Snippet<[PaperPlanSession, number]>;
	} = $props();

	let activeIndex = $state(clampIndex(untrack(() => initialIndex)));
	let tabButtons = $state<Array<HTMLButtonElement | undefined>>([]);
	let tabList = $state<HTMLDivElement | null>(null);

	const activeSession = $derived(sessions[activeIndex] ?? sessions[0]);

	function clampIndex(index: number): number {
		if (sessions.length === 0) return 0;
		return Math.max(0, Math.min(sessions.length - 1, index));
	}

	async function revealTab(index: number) {
		await tick();
		const tab = tabButtons[index];
		const list = tabList;
		if (!tab || !list) return;
		const tabRect = tab.getBoundingClientRect();
		const listRect = list.getBoundingClientRect();
		if (tabRect.left < listRect.left) {
			list.scrollLeft += tabRect.left - listRect.left;
		} else if (tabRect.right > listRect.right) {
			list.scrollLeft += tabRect.right - listRect.right;
		}
	}

	async function select(index: number, focus = false) {
		if (sessions.length === 0) return;
		activeIndex = clampIndex(index);
		if (focus) {
			await tick();
			tabButtons[activeIndex]?.focus();
		}
	}

	function move(direction: -1 | 1) {
		if (sessions.length === 0) return;
		select((activeIndex + direction + sessions.length) % sessions.length);
	}

	function onTabKeydown(event: KeyboardEvent, index: number) {
		let next: number;
		if (event.key === 'ArrowRight') next = (index + 1) % sessions.length;
		else if (event.key === 'ArrowLeft') next = (index - 1 + sessions.length) % sessions.length;
		else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = sessions.length - 1;
		else return;

		event.preventDefault();
		void select(next, true);
	}

	function onPagerKeydown(event: KeyboardEvent) {
		if (event.defaultPrevented) return;
		const target = event.target as HTMLElement | null;
		if (!target) return;
		// Let the tablist own its own roving focus.
		if (target.closest('[role="tab"]')) return;
		if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
		if (event.key === 'ArrowRight') {
			event.preventDefault();
			move(1);
		} else if (event.key === 'ArrowLeft') {
			event.preventDefault();
			move(-1);
		}
	}

	$effect(() => {
		const index = activeIndex;
		const count = sessions.length;
		if (count === 0) return;
		if (index > count - 1) {
			activeIndex = count - 1;
			return;
		}
		void revealTab(index);
	});

	onMount(() => {
		void revealTab(untrack(() => activeIndex));
	});
</script>

{#if activeSession}
	<div role="group" aria-label={label}>
		<div class="flex items-center gap-1.5">
			<button
				type="button"
				onclick={() => move(-1)}
				onkeydown={onPagerKeydown}
				disabled={sessions.length < 2}
				aria-label="Previous session"
				class="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full border border-sand-deep bg-paper text-ink-soft transition hover:border-teal/45 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
			>
				<Icon name="arrow-left" size={18} />
			</button>

			<div
				bind:this={tabList}
				role="tablist"
				aria-label={label}
				class="flex min-w-0 flex-1 gap-1 overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
			>
				{#each sessions as session, index (session.index)}
					<button
						bind:this={tabButtons[index]}
						type="button"
						role="tab"
						id={`${id}-tab-${session.index}`}
						aria-selected={index === activeIndex}
						aria-controls={`${id}-panel`}
						tabindex={index === activeIndex ? 0 : -1}
						onclick={() => select(index)}
						onkeydown={(event) => onTabKeydown(event, index)}
						aria-label={`Session ${session.index}: ${session.title}`}
						class="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full border px-2 text-sm font-semibold tabular-nums transition {index ===
						activeIndex
							? 'border-teal bg-teal text-paper shadow-sm shadow-teal/20'
							: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45 hover:text-ink'}"
					>
						{session.index}
					</button>
				{/each}
			</div>

			<button
				type="button"
				onclick={() => move(1)}
				onkeydown={onPagerKeydown}
				disabled={sessions.length < 2}
				aria-label="Next session"
				class="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full border border-sand-deep bg-paper text-ink-soft transition hover:border-teal/45 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
			>
				<Icon name="arrow-right" size={18} />
			</button>
		</div>

		<div class="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[0.62rem] text-ink-faint">
			<span class="uppercase tracking-[0.14em]">
				Session {activeSession.index} of {sessions.length}
			</span>
			<span class="hidden sm:inline">Use ← → to move between sessions</span>
		</div>

		<div
			id={`${id}-panel`}
			role="tabpanel"
			aria-labelledby={`${id}-tab-${activeSession.index}`}
			tabindex="0"
			onkeydown={onPagerKeydown}
			class="mt-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
		>
			{@render children(activeSession, activeIndex)}
		</div>
	</div>
{/if}
