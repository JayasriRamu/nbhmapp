<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { topicGlyph, topicLabel } from '#lib/topic';
	import type { Badge, NextScene, Revelation, VerifiedPractice } from '#lib/types';
	import Icon from './Icon.svelte';
	import MathMd from './MathMd.svelte';

	let {
		problemId,
		problemTitle,
		topic,
		badge,
		promptMd,
		revelation,
		portfolioPromptMd,
		nextScene = null,
		practice = null,
		sparksEarned = 0
	}: {
		problemId: string;
		problemTitle: string;
		topic: string;
		badge: Badge;
		promptMd: string;
		revelation: Revelation;
		portfolioPromptMd: string;
		nextScene?: NextScene | null;
		practice?: VerifiedPractice | null;
		sparksEarned?: number;
	} = $props();

	let reflection = $state(untrack(() => ''));
	let status = $state<'idle' | 'saving' | 'saved'>('idle');
	let error = $state('');
	let slideIndex = $state(0);
	let bodyEl: HTMLDivElement | undefined = $state();
	let touchStartX = 0;

	const slides = $derived.by(() => {
		const items = ['reveal', 'problem', 'note'];
		if (practice) items.push('practice');
		items.push('next');
		return items;
	});
	const slideCount = $derived(slides.length);
	const current = $derived(slides[slideIndex] ?? 'reveal');
	const isFirst = $derived(slideIndex === 0);
	const isLast = $derived(slideIndex >= slideCount - 1);
	const slideTitle = $derived(
		current === 'reveal'
			? 'The reveal'
			: current === 'problem'
				? 'The problem you solved'
				: current === 'note'
					? 'Your note'
					: current === 'practice'
						? 'Practice angles'
						: 'The next problem'
	);

	async function go(delta: number) {
		const next = Math.min(slideCount - 1, Math.max(0, slideIndex + delta));
		if (next === slideIndex) return;
		slideIndex = next;
		await tick();
		bodyEl?.scrollTo({ top: 0, behavior: 'auto' });
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
		const target = event.target as HTMLElement | null;
		if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
		event.preventDefault();
		void go(event.key === 'ArrowRight' ? 1 : -1);
	}

	function handleTouchStart(event: TouchEvent) {
		const target = event.target as HTMLElement | null;
		if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
			touchStartX = Number.NaN;
			return;
		}
		touchStartX = event.changedTouches[0]?.clientX ?? 0;
	}

	function handleTouchEnd(event: TouchEvent) {
		if (Number.isNaN(touchStartX)) return;
		const endX = event.changedTouches[0]?.clientX ?? touchStartX;
		const delta = endX - touchStartX;
		if (Math.abs(delta) < 48) return;
		void go(delta < 0 ? 1 : -1);
	}

	async function save() {
		status = 'saving';
		error = '';
		try {
			const response = await fetch(`/api/portfolio/${problemId}`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ reflection })
			});
			if (response.ok) {
				status = 'saved';
			} else {
				status = 'idle';
				error = 'That note could not be kept just now.';
			}
		} catch {
			status = 'idle';
			error = 'That note could not be kept just now.';
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<section class="curtain-in mx-auto max-w-3xl" aria-labelledby="curtain-headline">
	<article
		class="flex h-[clamp(18rem,calc(100dvh-22rem),38rem)] flex-col overflow-hidden rounded-3xl border border-amber/50 bg-linear-to-br from-amber-soft/55 via-paper to-paper-deep/70 shadow-[0_18px_60px_-30px_rgba(185,121,31,0.55)] sm:h-[clamp(26rem,calc(100dvh-14rem),46rem)]"
		ontouchstart={handleTouchStart}
		ontouchend={handleTouchEnd}
	>
		<header class="border-b border-amber/30 px-4 py-3 sm:px-6 sm:py-4">
			<div class="flex flex-wrap items-center gap-2">
				<span
					class="inline-flex items-center justify-center rounded-full bg-amber px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-paper"
				>
					Masterstroke
				</span>
				<span class="text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">
					{topicLabel(topic)}
				</span>
				<span class="text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">
					{badge === 'archive' ? 'From the archive' : 'Rehearsal cut'}
				</span>
				{#if sparksEarned > 0}
					<span
						class="spark-in rounded-full border border-amber/50 bg-amber-soft/50 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink"
					>
						✦ +{sparksEarned} sparks
					</span>
				{/if}
			</div>
			<div class="mt-2 flex items-end justify-between gap-3">
				<h1
					id="curtain-headline"
					class="font-serif text-2xl leading-tight tracking-tight text-ink sm:text-3xl"
				>
					{slideTitle}
				</h1>
				<span class="shrink-0 text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">
					{slideIndex + 1} / {slideCount}
				</span>
			</div>
		</header>

		<div class="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5" bind:this={bodyEl}>
			{#if current === 'reveal'}
				<div class="scene-in">
					<p class="text-[0.68rem] uppercase tracking-[0.24em] text-amber-ink">
						{revelation.eyebrow}
					</p>
					<h2 class="mt-3 font-serif text-3xl leading-tight tracking-tight text-ink sm:text-4xl">
						<MathMd source={revelation.headline_md} inline />
					</h2>
					<div class="mt-4 text-base leading-relaxed text-ink-soft">
						<MathMd source={revelation.body_md} />
					</div>
					<div class="mt-5 rounded-xl border border-sand bg-paper/70 p-3 text-xs leading-relaxed text-ink-faint">
						<MathMd source={revelation.provenance_md} />
					</div>
				</div>
			{:else if current === 'problem'}
				<div class="scene-in">
					<p class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">Question</p>
					<h2 class="mt-1 font-serif text-xl leading-tight text-ink">{problemTitle}</h2>
					<div
						class="question-prompt mt-3 rounded-2xl border border-amber/30 border-l-4 border-l-amber bg-paper/80 p-4 text-lg font-medium leading-8 text-ink sm:text-xl"
					>
						<MathMd source={promptMd} />
					</div>
					<p class="mt-4 text-sm leading-relaxed text-ink-soft">
						You cleared the final problem. The reveal card explains the idea behind it.
					</p>
				</div>
			{:else if current === 'note'}
				<div class="scene-in">
					<p class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">
						The note that makes it yours
					</p>
					<div class="mt-2 text-sm leading-relaxed text-ink">
						<MathMd source={portfolioPromptMd} />
					</div>

					<label class="mt-4 block text-sm text-ink-soft">
						Your reflection
						<textarea
							bind:value={reflection}
							rows="4"
							class="mt-2 w-full resize-y rounded-xl border border-sand bg-paper/90 p-3 text-sm text-ink outline-none focus:border-teal"
							placeholder="What clicked? Which warmup unlocked it?"
						></textarea>
					</label>
					<p class="mt-2 text-xs leading-relaxed text-ink-faint">
						The artifact is already in the gallery. A note is optional; write one whenever it
						feels useful.
					</p>

					<div class="mt-4 flex flex-wrap items-center gap-3">
						<button
							type="button"
							onclick={save}
							disabled={status === 'saving' || reflection.trim() === ''}
							class="inline-flex min-h-11 items-center justify-center rounded-full bg-amber px-5 py-2 text-sm text-paper shadow-sm shadow-amber/20 transition hover:bg-amber/90 disabled:opacity-60"
						>
							{status === 'saving' ? 'Keeping it…' : 'Keep this note'}
						</button>
						<a
							href="/portfolio"
							class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
						>
							Open the gallery
						</a>
						{#if status === 'saved'}
							<span class="text-sm text-teal">Kept quietly.</span>
						{/if}
						{#if error}
							<span class="text-sm text-amber-ink">{error}</span>
						{/if}
					</div>
				</div>
			{:else if current === 'practice' && practice}
				<div class="scene-in">
					<p class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">
						The angle path
					</p>
					<h2 class="mt-2 font-serif text-2xl leading-tight text-ink">
						{practice.angles.length} angle{practice.angles.length === 1 ? '' : 's'} · three
						problems each
					</h2>
					<p class="mt-3 text-sm leading-relaxed text-ink-soft">
						The full angle practice and the Lean verification note stay on their own page. Your
						reveal stays compact, and the proof workspace keeps its full detail.
					</p>

					<div class="mt-4 flex flex-wrap gap-2">
						{#each practice.angles as angle, index (angle.id)}
							<span
								class="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-sand bg-paper/80 px-3 py-1.5 text-xs text-ink-soft"
							>
								<span class="font-serif text-amber-ink">{index + 1}</span>
								<span class="min-w-0"><MathMd source={angle.label_md} inline /></span>
							</span>
						{/each}
					</div>

					{#if practice.verification}
						<div class="mt-4 rounded-xl border border-teal/30 bg-teal-soft/20 p-3 text-sm leading-relaxed text-ink-soft">
							<p class="font-medium text-teal">
								{practice.verification.status === 'partial'
									? 'Partially Lean-checked'
									: 'Lean-checked core'}
							</p>
							<div class="mt-1 text-xs leading-relaxed text-ink-soft">
								<MathMd source={practice.verification.scope_md} />
							</div>
						</div>
					{/if}

					<a
						href={`/problem/${problemId}/practice`}
						class="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
					>
						Open the angle path
						<Icon name="arrow-right" size={15} />
					</a>
				</div>
			{:else}
				<div class="scene-in">
					<p class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">
						The next problem
					</p>
					{#if nextScene}
						<a
							href={`/problem/${nextScene.id}`}
							class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-paper/75 p-4 text-ink transition hover:border-teal/50 hover:bg-teal-soft/20"
						>
							<span class="flex items-center gap-3">
								<span
									class="grid size-9 shrink-0 place-items-center rounded-full border border-amber/40 bg-amber-soft/30 font-serif text-lg text-amber-ink"
									aria-hidden="true"
								>
									{topicGlyph(nextScene.topic)}
								</span>
								<span>
									<span class="block font-serif text-xl">{nextScene.title}</span>
									<span class="mt-1 block text-xs text-ink-faint">{topicLabel(nextScene.topic)}</span>
								</span>
							</span>
							<span class="inline-flex items-center gap-1 text-sm text-teal">
								Open next problem <Icon name="arrow-right" size={15} />
							</span>
						</a>
					{:else}
						<p class="mt-3 text-sm leading-relaxed text-ink-soft">
							The map is quiet for now. Every seeded problem has had its reveal.
						</p>
					{/if}

					<div class="mt-5 flex flex-wrap gap-4 text-xs">
						<a
							href="/map"
							class="text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
						>
							← Back to the map
						</a>
						<a
							href="/portfolio"
							class="text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
						>
							Open the gallery
						</a>
						{#if practice}
							<a
								href={`/problem/${problemId}/practice`}
								class="text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
							>
								Open the angle path
							</a>
						{/if}
					</div>
				</div>
			{/if}
		</div>

		<footer class="border-t border-amber/25 bg-paper/70 px-4 py-3 sm:px-6">
			<div class="flex items-center justify-between gap-3">
				<button
					type="button"
					onclick={() => go(-1)}
					disabled={isFirst}
					aria-label="Previous reveal card"
					class="inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-35"
				>
					<span aria-hidden="true">‹</span>
					<span class="hidden sm:inline">Previous</span>
				</button>

				<div class="min-w-0 text-center">
					<p class="text-[0.66rem] uppercase tracking-[0.16em] text-ink-faint" aria-live="polite">
						Card {slideIndex + 1} of {slideCount}
					</p>
					<div class="mt-2 flex items-center justify-center gap-1.5" aria-hidden="true">
						{#each slides as slide, index (slide)}
							<span
								class="h-1.5 rounded-full transition-all {index === slideIndex
									? 'w-5 bg-amber'
									: 'w-1.5 bg-sand-deep'}"
							></span>
						{/each}
					</div>
				</div>

				<button
					type="button"
					onclick={() => go(1)}
					disabled={isLast}
					aria-label="Next reveal card"
					class="inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-35"
				>
					<span class="hidden sm:inline">Next</span>
					<span aria-hidden="true">›</span>
				</button>
			</div>
		</footer>
	</article>
</section>
