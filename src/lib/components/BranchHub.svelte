<script lang="ts">
	import { goto } from '$app/navigation';
	import { rankFor, sparksForLevel, totalSparks } from '#lib/rewards';
	import { actGlyph, topicGlyph, topicLabel } from '#lib/topic';
	import type { LevelProgress, NextScene, PublicProblem, VerifiedPractice } from '#lib/types';
	import Icon from './Icon.svelte';
	import MathMd from './MathMd.svelte';

	type Branch = PublicProblem['levels'][number];
	type BranchStatus = LevelProgress['status'];

	let {
		problem,
		nextScene,
		practice = null
	}: {
		problem: PublicProblem;
		nextScene: NextScene | null;
		practice?: VerifiedPractice | null;
	} = $props();

	let shortcutting = $state(false);
	let shortcutTrouble = $state('');

	const branches = $derived(
		problem.levels.filter((entry) => entry.level >= 1 && entry.level <= 3)
	);
	const sparks = $derived(totalSparks(problem.progress));
	const rank = $derived(rankFor(sparks));
	const clearedWarmups = $derived(
		[1, 2, 3].filter((level) => statusOf(level) === 'cleared').length
	);
	const finalStatus = $derived(statusOf(4));

	function statusOf(value: number) {
		return problem.progress.find((entry) => entry.level === value)?.status ?? 'locked';
	}

	async function takeShortcut() {
		if (shortcutting) return;
		shortcutting = true;
		shortcutTrouble = '';
		try {
			const response = await fetch('/api/attempts', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					levelId: `${problem.id}:0`,
					response: { optionId: 'ready' }
				})
			});
			if (!response.ok) throw new Error('That shortcut could not be opened just now.');
			await goto(`/problem/${problem.id}?level=4`);
		} catch (err) {
			shortcutTrouble = (err as Error).message;
		} finally {
			shortcutting = false;
		}
	}
</script>

<section class="curtain-in mx-auto max-w-4xl" aria-labelledby="crossroads-headline">
	<a
		href="/map"
		class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
	>
		← The map
	</a>

	<header class="mt-5">
		<div class="flex flex-wrap items-center gap-2">
			<span
				class="inline-flex items-center justify-center rounded-full bg-amber-soft/60 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink"
			>
				Phase II · The crossroads
			</span>
			<span
				class="inline-flex items-center justify-center rounded-full bg-sand/70 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-soft"
			>
				{topicLabel(problem.meta.topic)}
			</span>
			<span
				class="inline-flex items-center justify-center rounded-full border border-sand-deep px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint"
			>
				{problem.meta.badge === 'archive' ? 'Archive' : 'Rehearsal'}
			</span>
			<span
				class="ml-auto rounded-full border border-amber/40 bg-amber-soft/30 px-3 py-1 text-xs text-amber-ink"
			>
				✦ {sparks} sparks · {rank.label}
			</span>
		</div>

		<div class="mt-4 flex items-start gap-3">
			<span
				class="grid size-11 shrink-0 place-items-center rounded-full border border-amber/40 bg-amber-soft/40 font-serif text-xl text-amber-ink"
				aria-hidden="true"
			>
				{problem.card.icon ?? topicGlyph(problem.meta.topic)}
			</span>
			<div>
				<h1
					id="crossroads-headline"
					class="font-serif text-4xl leading-tight tracking-tight text-ink sm:text-5xl"
				>
					Three ways in. One final problem.
				</h1>
				<div class="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
					<MathMd source={problem.card.blurb_md} />
				</div>
			</div>
		</div>

		<div class="mt-6 flex flex-wrap items-center gap-3">
			<span class="inline-flex items-center justify-center rounded-full bg-teal-soft/60 px-3 py-1 text-xs text-teal">
				The Door · cleared
			</span>
			<div class="flex min-w-40 flex-1 items-center gap-1.5" aria-hidden="true">
				{#each [1, 2, 3] as level (level)}
					<span
						class="h-1.5 flex-1 rounded-full {statusOf(level) === 'cleared'
							? 'bg-teal'
							: 'bg-sand'}"
					></span>
				{/each}
				<span
					class="h-1.5 flex-1 rounded-full {finalStatus === 'cleared'
						? 'bg-amber'
						: finalStatus === 'available'
							? 'bg-amber/50'
							: 'bg-sand'}"
				></span>
			</div>
			<span class="text-xs text-ink-faint">{clearedWarmups} / 3 ways in</span>
		</div>
	</header>

	{#snippet branchCard(branch: Branch, status: BranchStatus)}
		<div class="flex items-center justify-between gap-2">
			<span class="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
				<span
					class="grid size-6 place-items-center rounded-full border border-sand-deep bg-paper/70 font-serif text-xs leading-none text-amber-ink"
					aria-hidden="true"
				>
					{actGlyph(branch.level)}
				</span>
				Level {branch.level}
			</span>
			{#if status === 'cleared'}
				<span class="inline-flex items-center justify-center rounded-full bg-teal px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-paper">
					Cleared
				</span>
			{:else if status === 'available'}
				<span class="inline-flex items-center justify-center rounded-full border border-amber/40 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-amber-ink">
					Open
				</span>
			{:else}
				<span class="inline-flex items-center justify-center rounded-full border border-sand-deep px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-ink-faint">
					Locked
				</span>
			{/if}
		</div>

		<h3 class="mt-3 font-serif text-2xl leading-tight text-ink">{branch.label}</h3>

		{#if 'concept_md' in branch && branch.concept_md}
			<div class="mt-3 text-sm leading-relaxed text-ink-soft">
				<MathMd source={branch.concept_md} />
			</div>
		{/if}

		{#if 'source_md' in branch && branch.source_md}
			<p class="mt-2 text-xs leading-relaxed text-ink-faint">{branch.source_md}</p>
		{/if}

		<div class="mt-auto flex items-center justify-between gap-2 pt-5 text-[0.65rem] uppercase tracking-[0.12em] text-ink-faint">
			<span>✦ +{sparksForLevel(branch.level)} if cleared</span>
			{#if status === 'locked'}
				<span class="text-ink-faint">Clear a way in first</span>
			{:else}
				<span class="inline-flex items-center gap-1 text-teal">
					{status === 'cleared' ? 'Review' : 'Begin'}
					<Icon name="arrow-right" size={14} />
				</span>
			{/if}
		</div>
	{/snippet}

	<section class="mt-8" aria-labelledby="branches-headline">
		<div class="flex flex-wrap items-baseline justify-between gap-2">
			<h2 id="branches-headline" class="font-serif text-2xl text-ink">Choose a way in</h2>
			<p class="text-xs text-ink-faint">Each branch is independent. Take them in any order.</p>
		</div>

		<div class="mt-4 grid gap-4 md:grid-cols-3">
			{#each branches as branch (branch.level)}
				{@const status = statusOf(branch.level)}
				{#if status === 'locked'}
					<div
						class="flex flex-col rounded-2xl border border-sand bg-card/45 p-5 opacity-70"
						aria-disabled="true"
					>
						{@render branchCard(branch, status)}
					</div>
				{:else}
					<a
						href={`/problem/${problem.id}?level=${branch.level}`}
						class="group flex flex-col rounded-2xl border p-5 shadow-sm transition {status === 'cleared'
							? 'border-teal/40 bg-teal-soft/20 hover:border-teal hover:shadow-md'
							: 'border-sand bg-card/80 hover:-translate-y-0.5 hover:border-teal/50 hover:bg-teal-soft/20 hover:shadow-md'}"
					>
						{@render branchCard(branch, status)}
					</a>
				{/if}
			{/each}
		</div>
	</section>

	<section class="mt-6" aria-labelledby="finale-headline">
		<h2 id="finale-headline" class="sr-only">The Masterstroke</h2>
		{#if finalStatus === 'locked'}
			<div class="rounded-2xl border border-dashed border-sand-deep bg-card/50 p-5 shadow-sm">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<div>
						<p class="text-[0.68rem] uppercase tracking-[0.18em] text-ink-faint">Phase III · The Masterstroke</p>
						<p class="mt-1 font-serif text-xl text-ink">The final problem is still in the fog.</p>
						<p class="mt-1 text-sm text-ink-soft">
							Clear the three ways in, or take the shortcut if the ground already feels solid.
						</p>
					</div>
					<span class="inline-flex items-center justify-center rounded-full bg-sand/70 px-3 py-1 text-xs text-ink-faint">
						{3 - clearedWarmups} left
					</span>
				</div>
			</div>
		{:else if finalStatus === 'cleared'}
			<div class="rounded-2xl border border-amber/50 bg-linear-to-br from-amber-soft/60 via-paper to-paper-deep/60 p-5 shadow-sm">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<div>
						<p class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">Phase III · Masterstroke cleared</p>
						<p class="mt-1 font-serif text-xl text-ink">This problem is already yours.</p>
						<p class="mt-1 text-sm text-ink-soft">
							The reveal can be reopened, or you can keep the reflection in the gallery.
						</p>
					</div>
					<div class="flex flex-wrap gap-2">
						<a
							href={`/problem/${problem.id}?level=4`}
							class="inline-flex items-center justify-center rounded-full border border-amber/40 bg-paper px-5 py-2 min-h-11 text-sm text-ink-soft transition hover:bg-amber-soft/30"
						>
							Revisit the reveal
						</a>
						{#if practice}
							<a
								href={`/problem/${problem.id}/practice`}
								class="inline-flex items-center justify-center rounded-full bg-teal px-5 py-2 min-h-11 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
							>
								Practice angles · {practice.angles.length}
							</a>
						{/if}
					</div>
				</div>
			</div>
		{:else}
			<a
				href={`/problem/${problem.id}?level=4`}
				class="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber/50 bg-linear-to-br from-amber-soft/60 via-paper to-paper-deep/60 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber hover:shadow-md"
			>
				<div>
					<p class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">Phase III · The Masterstroke</p>
					<p class="mt-1 font-serif text-xl text-ink">The final problem is open.</p>
					<p class="mt-1 text-sm text-ink-soft">One last problem, then the reveal.</p>
				</div>
				<span class="inline-flex items-center gap-1 text-sm text-amber-ink">
					Enter <Icon name="arrow-right" size={15} />
				</span>
			</a>
		{/if}
	</section>

	<div class="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
		<a
			href={`/problem/${problem.id}?level=0`}
			class="text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
		>
			Review the Door
		</a>
		{#if finalStatus === 'locked'}
			<button
				type="button"
				disabled={shortcutting}
				onclick={takeShortcut}
				class="text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink disabled:opacity-60"
			>
				{shortcutting ? 'Opening the final problem…' : 'I’ve got this — straight to the final problem'}
			</button>
		{/if}
	</div>

	{#if shortcutTrouble}
		<p class="mt-3 text-sm text-amber-ink">{shortcutTrouble}</p>
	{/if}

	{#if finalStatus === 'cleared'}
		<section class="mt-8 rounded-2xl border border-sand bg-card/70 p-5 shadow-sm">
			<p class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">The next problem</p>
			{#if nextScene}
				<a
					href={`/problem/${nextScene.id}`}
					class="mt-2 flex flex-wrap items-center justify-between gap-3 text-ink transition hover:text-teal"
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
				<p class="mt-2 text-sm text-ink-soft">
					The map is quiet for now. Every seeded problem has had its reveal.
				</p>
			{/if}
			<div class="mt-4 flex flex-wrap gap-4 text-xs">
				<a href="/map" class="text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink">Return to the map</a>
				<a href="/portfolio" class="text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink">Open the gallery</a>
			</div>
		</section>
	{/if}
</section>
