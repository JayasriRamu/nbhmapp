<script lang="ts">
	import { goto } from '$app/navigation';
	import { untrack } from 'svelte';
	import {
		buildPracticeMix,
		PRACTICE_MIX_MODES,
		practiceSubjectLabel,
		practiceSubtopicLabel,
		summarizePracticeMix,
		type PracticeMixMode,
		type PracticePoolQuestion,
		type PracticeSubjectCatalog
	} from '#lib/practice-pool';
	import type { CustomPracticeSetRecord } from '#lib/practice-pool';

	let {
		data
	}: {
		data: {
			pool: PracticePoolQuestion[];
			catalog: PracticeSubjectCatalog[];
			sets: CustomPracticeSetRecord[];
			years: number[];
			initial: { years: number[]; topics: string[]; subjects: string[] };
		};
	} = $props();

	let selectedYears = $state<number[]>(untrack(() => data.initial.years));
	let selectedTopics = $state<string[]>(untrack(() => data.initial.topics));
	let selectedParts = $state<string[]>(['Part M', 'Part D']);
	let includeSolved = $state(false);
	let mixMode = $state<PracticeMixMode>('balanced');
	let size = $state(20);
	let title = $state('');
	let saving = $state(false);
	let trouble = $state('');

	const filters = $derived({
		years: selectedYears,
		subjects: [] as string[],
		topics: selectedTopics,
		parts: selectedParts,
		includeSolved
	});
	const questions = $derived(buildPracticeMix(data.pool, filters, mixMode, size));
	const preview = $derived(summarizePracticeMix(questions));
	const selectedTopicSet = $derived(new Set(selectedTopics));

	function toggleYear(year: number) {
		selectedYears = selectedYears.includes(year)
			? selectedYears.filter((entry) => entry !== year)
			: [...selectedYears, year].sort((a, b) => b - a);
		if (selectedYears.length === 0) selectedYears = [...data.years];
	}

	function allYears() {
		selectedYears = [...data.years];
	}

	function togglePart(part: string) {
		selectedParts = selectedParts.includes(part)
			? selectedParts.filter((entry) => entry !== part)
			: [...selectedParts, part];
		if (selectedParts.length === 0) selectedParts = ['Part M', 'Part D'];
	}

	function subjectTopics(subject: PracticeSubjectCatalog): string[] {
		return subject.topics.map((topic) => topic.topic);
	}

	function subjectSelected(subject: PracticeSubjectCatalog): boolean {
		const topics = subjectTopics(subject);
		return topics.length > 0 && topics.every((topic) => selectedTopicSet.has(topic));
	}

	function toggleSubject(subject: PracticeSubjectCatalog) {
		const topics = subjectTopics(subject);
		if (subjectSelected(subject)) {
			selectedTopics = selectedTopics.filter((topic) => !topics.includes(topic));
			return;
		}
		selectedTopics = [...new Set([...selectedTopics, ...topics])];
	}

	function toggleTopic(topic: string) {
		selectedTopics = selectedTopicSet.has(topic)
			? selectedTopics.filter((entry) => entry !== topic)
			: [...selectedTopics, topic];
	}

	function clearTopics() {
		selectedTopics = [];
	}

	function sizeLabel(value: number): string {
		return value === 0 ? 'All' : String(value);
	}

	async function saveSet() {
		if (saving) return;
		saving = true;
		trouble = '';
		try {
			const response = await fetch('/api/practice-sets', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ title, filters, mixMode, size })
			});
			const payload = (await response.json()) as { id?: string; message?: string };
			if (!response.ok || !payload.id) {
				throw new Error(payload.message || 'The practice set could not be saved.');
			}
			await goto(`/practice/sets/${payload.id}`);
		} catch (error) {
			trouble = (error as Error).message;
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>Build a practice set — The Quiet Ladder</title>
</svelte:head>

<a
	href="/papers"
	class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
>
	← Past papers
</a>

<section class="mt-4 max-w-3xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Custom practice</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">Mix the years to your taste.</h1>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">
		Choose years, parts, and topics. The builder fills a set from the whole archive, then opens it
		as ordinary untimed ladders. Your official paper practice and tests are untouched.
	</p>
</section>

<div class="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_290px] lg:items-start">
	<section class="space-y-4">
		<div class="rounded-3xl border border-sand bg-card/75 p-4 shadow-sm sm:p-5">
			<label class="block text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint" for="set-title">
				Set name <span class="normal-case tracking-normal">(optional)</span>
			</label>
			<input
				id="set-title"
				bind:value={title}
				maxlength="80"
				placeholder="A calm algebra week"
				class="mt-2 min-h-11 w-full rounded-xl border border-sand-deep bg-paper px-3 py-2 text-sm text-ink outline-none transition focus:border-teal"
			/>
		</div>

		<div class="rounded-3xl border border-sand bg-card/75 p-4 shadow-sm sm:p-5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div>
					<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Step 1</p>
					<h2 class="mt-1 font-serif text-2xl text-ink">Years and parts</h2>
				</div>
				<button
					type="button"
					onclick={allYears}
					class="min-h-11 rounded-full border border-sand bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/45"
				>
					All years
				</button>
			</div>

			<div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose years">
				{#each data.years as year (year)}
					<button
						type="button"
						onclick={() => toggleYear(year)}
						aria-pressed={selectedYears.includes(year)}
						class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-bold tabular-nums transition {selectedYears.includes(
						year
					)
							? 'border-teal bg-teal text-paper'
							: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
					>
						{year}
					</button>
				{/each}
			</div>

			<div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose parts">
				{#each ['Part M', 'Part D'] as part (part)}
					<button
						type="button"
						onclick={() => togglePart(part)}
						aria-pressed={selectedParts.includes(part)}
						class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition {selectedParts.includes(
						part
					)
							? 'border-teal bg-teal text-paper'
							: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
					>
						{part}
					</button>
				{/each}
				<label class="inline-flex min-h-11 items-center gap-2 rounded-full border border-sand bg-paper/70 px-3 py-1.5 text-xs text-ink-soft">
					<input type="checkbox" bind:checked={includeSolved} class="size-4 accent-teal" />
					Include solved
				</label>
			</div>
		</div>

		<div class="rounded-3xl border border-sand bg-card/75 p-4 shadow-sm sm:p-5">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div>
					<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Step 2</p>
					<h2 class="mt-1 font-serif text-2xl text-ink">Topics</h2>
				</div>
				<button
					type="button"
					onclick={clearTopics}
					class="min-h-11 rounded-full border border-sand bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/45"
				>
					All topics
				</button>
			</div>
			<p class="mt-2 text-xs leading-relaxed text-ink-faint">
				Leave everything unselected to draw from every subject. Open a subject to pick narrower
				subtopics.
			</p>

			<div class="mt-3 grid gap-2">
				{#each data.catalog as subject (subject.subject)}
					<details class="rounded-2xl border border-sand bg-paper/55 p-3" open={subjectSelected(subject)}>
						<summary class="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
							<span class="font-semibold text-ink">{practiceSubjectLabel(subject.subject)}</span>
							<span class="text-xs tabular-nums text-ink-faint">{subject.total} questions</span>
						</summary>
						<div class="mt-2 flex flex-wrap gap-1.5">
							<button
								type="button"
								onclick={() => toggleSubject(subject)}
								aria-pressed={subjectSelected(subject)}
								class="min-h-11 rounded-full border px-3 py-1.5 text-xs font-semibold transition {subjectSelected(
								subject
							)
									? 'border-teal bg-teal text-paper'
									: 'border-teal/35 bg-teal-soft/20 text-teal hover:border-teal'}"
							>
								{subjectSelected(subject) ? 'Selected' : `All ${practiceSubjectLabel(subject.subject)}`}
							</button>
							{#each subject.topics as topic (topic.topic)}
								<button
									type="button"
									onclick={() => toggleTopic(topic.topic)}
									aria-pressed={selectedTopicSet.has(topic.topic)}
									class="min-h-11 rounded-full border px-3 py-1.5 text-xs transition {selectedTopicSet.has(
									topic.topic
								)
										? 'border-teal bg-teal-soft/40 font-semibold text-teal'
										: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
								>
									{practiceSubtopicLabel(topic.topic)}
									<span class="ml-1 tabular-nums text-ink-faint">{topic.total}</span>
								</button>
							{/each}
						</div>
					</details>
				{/each}
			</div>
		</div>

		<div class="rounded-3xl border border-sand bg-card/75 p-4 shadow-sm sm:p-5">
			<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Step 3</p>
			<h2 class="mt-1 font-serif text-2xl text-ink">Mix and size</h2>

			<div class="mt-3 grid gap-2 sm:grid-cols-2">
				{#each PRACTICE_MIX_MODES as mode (mode.key)}
					<button
						type="button"
						onclick={() => (mixMode = mode.key)}
						aria-pressed={mixMode === mode.key}
						class="rounded-2xl border p-3 text-left transition {mixMode === mode.key
							? 'border-teal bg-teal-soft/30'
							: 'border-sand bg-paper/60 hover:border-teal/45'}"
					>
						<span class="block text-sm font-semibold text-ink">{mode.label}</span>
						<span class="mt-0.5 block text-xs leading-relaxed text-ink-soft">{mode.note}</span>
					</button>
				{/each}
			</div>

			<div class="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Choose set size">
				{#each [10, 20, 40, 0] as option (option)}
					<button
						type="button"
						onclick={() => (size = option)}
						aria-pressed={size === option}
						class="min-h-11 rounded-full border px-4 py-2 text-xs font-semibold transition {size ===
						option
							? 'border-teal bg-teal text-paper'
							: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
					>
						{sizeLabel(option)}
					</button>
				{/each}
			</div>
		</div>
	</section>

	<aside class="rounded-3xl border border-sand bg-card/75 p-4 shadow-sm lg:sticky lg:top-24">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Preview</p>
		<h2 class="mt-1 font-serif text-2xl text-ink">{preview.total} questions</h2>
		<p class="mt-1 text-xs leading-relaxed text-ink-soft">
			{PRACTICE_MIX_MODES.find((mode) => mode.key === mixMode)?.label} mix.
		</p>

		<div class="mt-3 space-y-1.5 text-xs">
			{#each Object.entries(preview.subjects) as [subject, count] (subject)}
				<div class="flex items-center justify-between gap-2 rounded-lg bg-paper/65 px-2.5 py-1.5">
					<span class="text-ink-soft">{practiceSubjectLabel(subject)}</span>
					<span class="font-bold tabular-nums text-ink">{count}</span>
				</div>
			{/each}
		</div>

		<div class="mt-3 flex flex-wrap gap-1.5 text-[0.65rem] tabular-nums text-ink-soft">
			{#each Object.entries(preview.years) as [year, count] (year)}
				<span class="rounded-full bg-paper-deep/70 px-2.5 py-1">{year} · {count}</span>
			{/each}
		</div>

		<button
			type="button"
			onclick={saveSet}
			disabled={saving || preview.total === 0}
			class="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-50"
		>
			{saving ? 'Saving…' : preview.total === 0 ? 'No questions match' : 'Save and start'}
		</button>
		{#if trouble}
			<p class="mt-3 rounded-xl border border-sand bg-paper/70 p-3 text-sm text-ink-soft">{trouble}</p>
		{/if}
		<p class="mt-3 text-[0.68rem] leading-relaxed text-ink-faint">
			The set is a snapshot. Later changes to your filters do not rewrite it.
		</p>

		{#if data.sets.length > 0}
			<div class="mt-5 border-t border-sand/70 pt-4">
				<h3 class="font-serif text-lg text-ink">Saved sets</h3>
				<div class="mt-2 grid gap-1.5">
					{#each data.sets as set (set.id)}
						<a
							href={`/practice/sets/${set.id}`}
							class="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-sand bg-paper/60 px-3 py-2 text-xs text-ink-soft transition hover:border-teal/45 hover:text-ink"
						>
							<span class="truncate">{set.title}</span>
							<span class="shrink-0 font-bold tabular-nums text-ink-faint">{set.questionIds.length}</span>
						</a>
					{/each}
				</div>
			</div>
		{/if}
	</aside>
</div>
