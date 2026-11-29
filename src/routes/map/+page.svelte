<script lang="ts">
	import QuestNode from '#lib/components/QuestNode.svelte';
	import ResetProgress from '#lib/components/ResetProgress.svelte';
	import { PHASES, phaseForProblem, topicOrder, type PhaseId, type PhaseMeta } from '#lib/phases';
	import { rankFor } from '#lib/rewards';
	import { titleCase, topicGlyph } from '#lib/topic';
	import type { ProblemSummary } from '#lib/types';

	let { data }: { data: { summaries: ProblemSummary[] } } = $props();

	let activePhaseId = $state<PhaseId | null>(null);
	let activeTopicSlug = $state<string | null>(null);

	const cleared = $derived(data.summaries.reduce((total, item) => total + item.cleared_count, 0));
	const levels = $derived(data.summaries.reduce((total, item) => total + item.level_count, 0));
	const sparks = $derived(data.summaries.reduce((total, item) => total + item.sparks, 0));
	const rank = $derived(rankFor(sparks));

	type TopicGroup = {
		slug: string;
		label: string;
		items: ProblemSummary[];
		total: number;
		cleared: number;
		percent: number;
	};

	type PhaseGroup = PhaseMeta & {
		topics: TopicGroup[];
		items: ProblemSummary[];
		total: number;
		cleared: number;
		percent: number;
	};

	const phaseGroups = $derived.by(() => {
		const grouped = new Map<PhaseId, Map<string, ProblemSummary[]>>();
		for (const summary of data.summaries) {
			const phaseId = phaseForProblem(summary);
			const topics = grouped.get(phaseId) ?? new Map<string, ProblemSummary[]>();
			const slug = summary.topic.split('/')[0] ?? 'other';
			const items = topics.get(slug) ?? [];
			items.push(summary);
			topics.set(slug, items);
			grouped.set(phaseId, topics);
		}

		return PHASES.map((phase) => {
			const topicMap = grouped.get(phase.id) ?? new Map<string, ProblemSummary[]>();
			const topics: TopicGroup[] = [...topicMap.entries()]
				.map(([slug, items]) => {
					const total = items.reduce((sum, item) => sum + item.level_count, 0);
					const groupCleared = items.reduce((sum, item) => sum + item.cleared_count, 0);
					return {
						slug,
						label:
							phase.id === 'combinatorics' && slug === 'sequences'
								? 'Repeated Averaging'
								: titleCase(slug),
						items,
						total,
						cleared: groupCleared,
						percent: total === 0 ? 0 : Math.round((groupCleared / total) * 100)
					};
				})
				.sort((a, b) => topicOrder(a.slug) - topicOrder(b.slug));
			const items = topics.flatMap((topic) => topic.items);
			const total = items.reduce((sum, item) => sum + item.level_count, 0);
			const phaseCleared = items.reduce((sum, item) => sum + item.cleared_count, 0);

			return {
				...phase,
				topics,
				items,
				total,
				cleared: phaseCleared,
				percent: total === 0 ? 0 : Math.round((phaseCleared / total) * 100)
			};
		});
	});

	const activePhase = $derived(
		phaseGroups.find((phase) => phase.id === activePhaseId) ?? null
	);

	const activeTopic = $derived(
		activePhase?.topics.find((topic) => topic.slug === activeTopicSlug) ??
			activePhase?.topics.find((topic) => topic.cleared > 0) ??
			activePhase?.topics[0] ??
			null
	);

	function selectPhase(phase: PhaseGroup) {
		activePhaseId = phase.id;
		activeTopicSlug = null;
	}

	function onPhaseKeydown(event: KeyboardEvent, index: number) {
		if (phaseGroups.length === 0) return;
		const last = phaseGroups.length - 1;
		let next = index;
		if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
		else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
		else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = last;
		else return;

		event.preventDefault();
		const phase = phaseGroups[next];
		if (!phase) return;
		selectPhase(phase);
		requestAnimationFrame(() => {
			document.getElementById(`phase-tab-${phase.id}`)?.focus();
		});
	}

	function onTopicKeydown(event: KeyboardEvent, index: number) {
		const phase = activePhase;
		if (!phase || phase.topics.length === 0) return;
		const last = phase.topics.length - 1;
		let next = index;
		if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
		else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
		else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = last;
		else return;

		event.preventDefault();
		const topic = phase.topics[next];
		if (!topic) return;
		activeTopicSlug = topic.slug;
		requestAnimationFrame(() => {
			document.getElementById(`topic-tab-${phase.id}-${topic.slug}`)?.focus();
		});
	}
</script>

<svelte:head>
	<title>Problems — The Quiet Ladder</title>
</svelte:head>

<section class="flex flex-wrap items-end justify-between gap-4">
	<div>
		<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">The problem map</p>
		<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">Clear the fog, one idea at a time.</h1>
		<p class="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
			Start with one of the five phases, then choose a topic inside it. Each topic centres on one
			key five-step problem, with a short angle path waiting after a finale miss. The Algebra phase
			also holds the proof studio. Nothing is timed, and no node can be lost. Cleared steps stay
			lit; the rest waits quietly.
		</p>
	</div>
	<div class="rounded-2xl border border-sand bg-card/80 px-4 py-3 text-sm text-ink-soft shadow-sm">
		<span class="font-serif text-2xl text-ink">{cleared}</span> of {levels} steps cleared
		<span class="mt-1 block text-xs text-amber-ink">✦ {sparks} sparks · {rank.label}</span>
		<div class="mt-1">
			<ResetProgress />
		</div>
	</div>
</section>

{#if data.summaries.length > 0}
	<section class="mt-7" aria-label="Mathematical phases">
		<div class="flex items-baseline justify-between gap-3">
			<h2 class="font-serif text-xl text-ink">Browse by phase</h2>
			<p class="text-sm font-bold uppercase tracking-[0.12em] text-ink-soft">
				{phaseGroups.length} phases
			</p>
		</div>

		<div role="tablist" aria-label="Mathematical phases" class="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
			{#each phaseGroups as phase, index (phase.id)}
				{@const selected = activePhase?.id === phase.id}
				<button
					type="button"
					role="tab"
					id={`phase-tab-${phase.id}`}
					aria-selected={selected}
					aria-controls={selected ? `phase-panel-${phase.id}` : undefined}
					tabindex={selected || (!activePhase && index === 0) ? 0 : -1}
					title={`${phase.label} (${phase.items.length} ${phase.items.length === 1 ? 'problem' : 'problems'})`}
					onclick={() => selectPhase(phase)}
					onkeydown={(event) => onPhaseKeydown(event, index)}
					class="flex min-h-16 items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal sm:min-h-12 {selected
						? 'border-teal bg-teal text-paper shadow-sm shadow-teal/25'
						: 'border-sand bg-card/75 text-ink-soft hover:border-teal/40 hover:bg-teal-soft/20 hover:text-ink'}"
				>
					<span
						class="grid size-7 shrink-0 place-items-center rounded-full border font-serif text-base {selected
							? 'border-paper/35 bg-paper/15 text-paper'
							: 'border-amber/35 bg-amber-soft/30 text-amber-ink'}"
						aria-hidden="true"
					>
						{phase.glyph}
					</span>
					<span class="min-w-0">
						<span class="block text-sm font-semibold leading-tight">{phase.label}</span>
						<span
							class="mt-1 block text-sm font-bold leading-tight tabular-nums {selected
								? 'text-paper/90'
								: 'text-ink-soft'}"
						>
							{phase.items.length}
							{phase.items.length === 1 ? 'problem' : 'problems'} · {phase.percent}%
						</span>
					</span>
				</button>
			{/each}
		</div>
	</section>

	{#if activePhase}
		<div
			id={`phase-panel-${activePhase.id}`}
			role="tabpanel"
			aria-labelledby={`phase-tab-${activePhase.id}`}
			class="mt-5"
		>
			<div class="flex flex-wrap items-baseline justify-between gap-3">
				<div>
					<h2 class="font-serif text-lg text-ink">Topics in {activePhase.label}</h2>
					<p class="mt-1 max-w-2xl text-xs leading-relaxed text-ink-faint">{activePhase.note}</p>
				</div>
				<p class="text-sm font-bold uppercase tracking-[0.12em] text-ink-soft">
					{activePhase.topics.length}
					{activePhase.topics.length === 1 ? 'topic' : 'topics'}
				</p>
			</div>

			{#if activePhase.topics.length > 0}
				<div
					role="tablist"
					aria-label={`Topics in ${activePhase.label}`}
					class="mt-3 flex flex-wrap gap-1.5"
				>
					{#each activePhase.topics as topic, index (topic.slug)}
						{@const selected = activeTopic?.slug === topic.slug}
						<button
							type="button"
							role="tab"
							id={`topic-tab-${activePhase.id}-${topic.slug}`}
							aria-selected={selected}
							aria-controls={selected
								? `topic-panel-${activePhase.id}-${topic.slug}`
								: undefined}
							tabindex={selected ? 0 : -1}
							title={`${topic.label} (${topic.items.length} ${topic.items.length === 1 ? 'problem' : 'problems'})`}
							onclick={() => (activeTopicSlug = topic.slug)}
							onkeydown={(event) => onTopicKeydown(event, index)}
							class="flex min-h-11 items-center gap-2 rounded-full border px-3 py-2 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal {selected
								? 'border-amber bg-amber-soft/55 text-ink shadow-sm'
								: 'border-sand bg-card/75 text-ink-soft hover:border-amber/40 hover:bg-amber-soft/20 hover:text-ink'}"
						>
							<span
								class="grid size-5 shrink-0 place-items-center rounded-full border text-xs {selected
									? 'border-amber/45 bg-paper/60 text-amber-ink'
									: 'border-amber/30 bg-amber-soft/25 text-amber-ink'}"
								aria-hidden="true"
							>
								{topicGlyph(topic.items[0]?.topic ?? '')}
							</span>
							<span class="text-sm font-semibold">{topic.label}</span>
							<span
								class="rounded-full px-2 py-0.5 text-sm font-bold tabular-nums {selected
									? 'bg-paper/80 text-ink'
									: 'bg-paper text-ink-soft'}"
							>
								{topic.items.length}
							</span>
						</button>
					{/each}
				</div>
			{:else}
				<p class="mt-3 rounded-xl border border-sand bg-card/60 p-4 text-sm text-ink-soft">
					No topics are seeded in this phase yet.
				</p>
			{/if}
		</div>

		{#if activeTopic}
			<div
				id={`topic-panel-${activePhase.id}-${activeTopic.slug}`}
				role="tabpanel"
				aria-labelledby={`topic-tab-${activePhase.id}-${activeTopic.slug}`}
				class="mt-4 rounded-2xl border border-sand bg-card/55 p-4 shadow-sm"
			>
				<div class="flex flex-wrap items-end justify-between gap-3">
					<div class="flex items-center gap-3">
						<span
							class="grid size-10 shrink-0 place-items-center rounded-full border border-amber/40 bg-amber-soft/30 font-serif text-xl text-amber-ink"
							aria-hidden="true"
						>
							{topicGlyph(activeTopic.items[0]?.topic ?? '')}
						</span>
						<div>
							<p class="text-[0.62rem] uppercase tracking-[0.16em] text-amber-ink">
								{activePhase.label}
							</p>
							<h2 class="font-serif text-2xl tracking-tight text-ink">{activeTopic.label}</h2>
							<p class="mt-1 text-xs text-ink-faint">
								{activeTopic.items.length}
								{activeTopic.items.length === 1 ? 'problem' : 'problems'} in this topic
							</p>
						</div>
					</div>
					<span class="rounded-full bg-paper px-3 py-1 text-xs text-ink-soft">
						{activeTopic.cleared} / {activeTopic.total} steps
					</span>
				</div>
				<div
					class="mt-3 h-1.5 overflow-hidden rounded-full bg-sand/70"
					role="progressbar"
					aria-label={`${activeTopic.label} progress`}
					aria-valuenow={activeTopic.percent}
					aria-valuemin="0"
					aria-valuemax="100"
				>
					<div
						class="h-full rounded-full bg-teal transition-[width] duration-500"
						style={`width: ${activeTopic.percent}%`}
					></div>
				</div>
				<div class="mt-4 grid gap-4 {activeTopic.items.length > 1 ? 'sm:grid-cols-2' : ''}">
					{#each activeTopic.items as summary (summary.id)}
						<QuestNode {summary} />
					{/each}
				</div>
			</div>
		{/if}
	{:else}
		<p class="mt-4 rounded-2xl border border-dashed border-sand bg-card/55 p-5 text-sm text-ink-soft">
			Choose a phase above to see its topics and problems.
		</p>
	{/if}
{:else}
	<p class="mt-8 rounded-2xl border border-sand bg-card/70 p-5 text-sm text-ink-soft shadow-sm">
		No problems are seeded yet. Run the content and database steps to fill the map.
	</p>
{/if}

<section class="mt-10 flex flex-wrap gap-4 text-xs text-ink-faint">
	<span class="flex items-center gap-2"><span class="size-2.5 rounded-full bg-sand-deep"></span> Fog — not begun</span>
	<span class="flex items-center gap-2"><span class="size-2.5 rounded-full bg-amber"></span> In progress</span>
	<span class="flex items-center gap-2"><span class="size-2.5 rounded-full bg-teal"></span> Masterstroke cleared</span>
</section>
