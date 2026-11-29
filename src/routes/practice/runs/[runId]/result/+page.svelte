<script lang="ts">
	import { untrack } from 'svelte';
	import MathMd from '#lib/components/MathMd.svelte';
	import { isPaperAnswerPresent } from '#lib/paper-score';
	import { practiceRunModeLabel } from '#lib/practice-run';
	import { topicLabel } from '#lib/topic';
	import type {
		AnswerPayload,
		PracticeRunResult,
		PracticeRunReviewItem
	} from '#lib/types';

	let {
		data
	}: {
		data: { result: PracticeRunResult; setExists: boolean };
	} = $props();

	const result = untrack(() => data.result);
	const attemptedShare = $derived(
		result.total === 0 ? 0 : Math.round((result.attempted / result.total) * 100)
	);
	const attemptedAccuracy = $derived(
		result.attempted === 0 ? 0 : Math.round((result.correct / result.attempted) * 100)
	);
	const groups = (() => {
		const grouped: Array<{
			problemId: string;
			number: number;
			year: number;
			title: string;
			topic: string;
			items: PracticeRunReviewItem[];
		}> = [];
		for (const item of result.review) {
			const last = grouped.at(-1);
			if (last && last.problemId === item.problemId) {
				last.items.push(item);
			} else {
				grouped.push({
					problemId: item.problemId,
					number: item.number,
					year: item.year,
					title: item.title,
					topic: item.topic,
					items: [item]
				});
			}
		}
		return grouped;
	})();

	function formatDuration(seconds: number): string {
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.floor((seconds % 3600) / 60);
		return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
	}

	function isAttempted(item: PracticeRunReviewItem): boolean {
		return item.response !== null && isPaperAnswerPresent(item.response);
	}

	function statusLabel(item: PracticeRunReviewItem): string {
		if (!isAttempted(item)) return 'Not attempted';
		if (!item.autoGraded) return 'Not auto-marked';
		return item.isCorrect ? 'Correct' : 'Needs another look';
	}

	function statusClass(item: PracticeRunReviewItem): string {
		if (!isAttempted(item)) return 'bg-sand/50 text-ink-faint';
		if (!item.autoGraded) return 'bg-sand/50 text-ink-soft';
		return item.isCorrect ? 'bg-teal-soft/60 text-teal' : 'bg-amber-soft/50 text-amber-ink';
	}

	function valueText(value: unknown): string {
		if (typeof value === 'boolean') return value ? 'True' : 'False';
		if (Array.isArray(value)) {
			return value.map((entry) => (entry === null ? 'blank' : String(entry))).join(', ');
		}
		if (value === null || value === undefined || value === '') return 'Not attempted';
		return String(value);
	}

	function correctAnswerText(answer: AnswerPayload): string {
		switch (answer.type) {
			case 'boolean':
				return answer.value ? 'True' : 'False';
			case 'boolean_pair':
				return `(a) ${answer.value[0] ? 'True' : 'False'} · (b) ${answer.value[1] ? 'True' : 'False'}`;
			case 'multi_choice':
				return answer.value.join(', ');
			case 'choice':
				return answer.value;
			case 'number':
				return String(answer.value);
			case 'proof':
				return 'A written argument.';
			default:
				return answer.value;
		}
	}

	function optionFor(item: PracticeRunReviewItem, optionId: string) {
		return item.options?.find((option) => option.id === optionId);
	}

	function pairText(item: PracticeRunReviewItem): string {
		const values = Array.isArray(item.response?.value) ? item.response.value : [];
		return values
			.map((entry, index) => {
				const label = entry === null ? 'blank' : entry ? 'True' : 'False';
				return `(${String.fromCharCode(97 + index)}) ${label}`;
			})
			.join(' · ');
	}
</script>

<svelte:head>
	<title>Timed-run review · {result.setTitle} — The Quiet Ladder</title>
</svelte:head>

{#if data.setExists}
	<a
		href={`/practice/sets/${result.setId}`}
		class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
	>
		← {result.setTitle}
	</a>
{:else}
	<a
		href="/practice/custom"
		class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
	>
		← Custom practice
	</a>
{/if}

<section class="mt-4 max-w-3xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Custom timed run · practice estimate</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">The run is marked.</h1>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">
		{practiceRunModeLabel(result.includeWarmups)} · {result.total} items · {formatDuration(result.timeUsedSeconds)}
		used. This is not an official M-Score or D-Score.
	</p>
</section>

<section class="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Run score">
	<div class="rounded-3xl border border-teal/35 bg-teal-soft/25 p-5 shadow-sm">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-teal">Correct</p>
		<p class="mt-1 font-serif text-4xl tabular-nums text-ink">{result.correct}</p>
		<p class="mt-1 text-xs text-ink-soft">out of {result.total}</p>
	</div>
	<div class="rounded-3xl border border-sand bg-card/75 p-5 shadow-sm">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-ink-faint">Attempted</p>
		<p class="mt-1 font-serif text-4xl tabular-nums text-ink">{result.attempted}</p>
		<p class="mt-1 text-xs text-ink-soft">{attemptedShare}% of the run</p>
	</div>
	<div class="rounded-3xl border border-amber/35 bg-amber-soft/25 p-5 shadow-sm">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">Accuracy</p>
		<p class="mt-1 font-serif text-4xl tabular-nums text-ink">{attemptedAccuracy}%</p>
		<p class="mt-1 text-xs text-ink-soft">of attempted items</p>
	</div>
</section>

<section class="mt-6 grid gap-4 lg:grid-cols-2">
	<div class="rounded-2xl border border-sand bg-card/75 p-4">
		<h2 class="font-serif text-xl text-ink">By level</h2>
		<div class="mt-3 grid gap-2">
			{#each result.byLevel as level (level.level)}
				<div class="flex items-center justify-between gap-3 rounded-xl border border-sand bg-paper/60 p-3">
					<div class="min-w-0">
						<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">Level {level.level}</p>
						<p class="truncate text-sm font-semibold text-ink">{level.label}</p>
					</div>
					<p class="shrink-0 text-sm font-bold tabular-nums text-ink">
						{level.correct}<span class="text-xs font-normal text-ink-faint">/{level.total}</span>
					</p>
				</div>
			{/each}
		</div>
	</div>

	<div class="rounded-2xl border border-sand bg-card/75 p-4">
		<h2 class="font-serif text-xl text-ink">By topic</h2>
		<div class="mt-3 grid gap-2">
			{#each result.byTopic as topic (topic.topic)}
				<div class="flex items-center justify-between gap-3 rounded-xl border border-sand bg-paper/60 p-3">
					<div class="min-w-0">
						<p class="truncate text-sm font-semibold text-ink">{topicLabel(topic.topic)}</p>
						<p class="text-[0.62rem] text-ink-faint">{topic.attempted} attempted</p>
					</div>
					<p class="shrink-0 text-sm font-bold tabular-nums text-ink">
						{topic.correct}<span class="text-xs font-normal text-ink-faint">/{topic.total}</span>
					</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<section class="mt-6" aria-labelledby="run-review-heading">
	<div class="flex flex-wrap items-end justify-between gap-2">
		<h2 id="run-review-heading" class="font-serif text-2xl text-ink">The review</h2>
		<p class="text-xs text-ink-faint">Grouped by problem ladder.</p>
	</div>

	<div class="mt-3 grid gap-3">
		{#each groups as group, index (group.problemId)}
			{@const groupCorrect = group.items.filter((item) => item.isCorrect).length}
			<details
				class="rounded-2xl border border-sand bg-card/75 p-4 shadow-sm"
				open={index === 0}
			>
				<summary class="cursor-pointer">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<div class="min-w-0">
							<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
								{group.year} · Q{group.number}
							</p>
							<p class="truncate font-semibold text-ink">{group.title}</p>
							<p class="mt-0.5 text-[0.68rem] text-ink-faint">{topicLabel(group.topic)}</p>
						</div>
						<span class="rounded-full border border-sand-deep px-2.5 py-1 text-[0.62rem] font-semibold tabular-nums text-ink-soft">
							{groupCorrect}/{group.items.length}
						</span>
					</div>
				</summary>

				<div class="mt-4 grid gap-3">
					{#each group.items as item (item.itemId)}
						<article class="rounded-xl border border-sand bg-paper/60 p-3">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<p class="text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink">
									Level {item.level} · {item.levelLabel}
								</p>
								<span class="rounded-full px-2.5 py-1 text-[0.62rem] font-semibold {statusClass(item)}">
									{statusLabel(item)}
								</span>
							</div>
							<div class="mt-2 text-sm leading-relaxed text-ink">
								<MathMd source={item.prompt_md} />
							</div>

							<div class="mt-3 grid gap-2 sm:grid-cols-2">
								<div class="rounded-xl border border-sand bg-card/70 p-3">
									<p class="text-[0.58rem] uppercase tracking-[0.12em] text-ink-faint">Your answer</p>
									<div class="mt-1 text-sm text-ink">
										{#if !isAttempted(item)}
											<span class="text-ink-faint">Not attempted</span>
										{:else if item.response?.optionId}
											{@const option = optionFor(item, item.response.optionId)}
											<span>{item.response.optionId}{#if option}. <MathMd source={option.text_md} inline />{/if}</span>
										{:else if item.kind === 'true_false_pair' && Array.isArray(item.response?.value)}
											<span>{pairText(item)}</span>
										{:else}
											<span>{valueText(item.response?.value)}</span>
										{/if}
									</div>
								</div>
								<div class="rounded-xl border border-teal/30 bg-teal-soft/15 p-3">
									<p class="text-[0.58rem] uppercase tracking-[0.12em] text-teal">Correct answer</p>
									<div class="mt-1 text-sm text-ink">
										{#if item.correctAnswer.type === 'choice'}
											{@const option = optionFor(item, item.correctAnswer.value)}
											<span>{item.correctAnswer.value}{#if option}. <MathMd source={option.text_md} inline />{/if}</span>
										{:else}
											<span>{correctAnswerText(item.correctAnswer)}</span>
										{/if}
									</div>
								</div>
							</div>

							{#if item.explanationMd}
								<div class="mt-3 rounded-xl border border-sand bg-paper/70 p-3 text-sm leading-relaxed text-ink-soft">
									<MathMd source={item.explanationMd} />
								</div>
							{/if}

							{#if item.conceptMd || item.sourceMd}
								<p class="mt-2 text-[0.68rem] leading-relaxed text-ink-faint">
									{#if item.conceptMd}{item.conceptMd}{/if}
									{#if item.conceptMd && item.sourceMd} · {/if}
									{#if item.sourceMd}{item.sourceMd}{/if}
								</p>
							{/if}

							<a
								href={`/problem/${item.problemId}?entry=practice&set=${result.setId}`}
								class="mt-3 inline-flex text-xs font-semibold text-teal underline decoration-teal/30 underline-offset-4 hover:text-ink"
							>
								Open the full ladder →
							</a>
						</article>
					{/each}
				</div>
			</details>
		{/each}
	</div>
</section>

<section class="mt-6 rounded-2xl border border-sand bg-card/70 p-4 text-xs leading-relaxed text-ink-faint">
	The Door (Level 0) is skipped in timed runs because it is ungraded. Untimed practice keeps the
	whole five-level ladder, including the Door.
</section>

<div class="mt-6 flex flex-wrap gap-2">
	{#if data.setExists}
		<a
			href={`/practice/sets/${result.setId}/timed`}
			class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
		>
			Try another timed run →
		</a>
		<a
			href={`/practice/sets/${result.setId}`}
			class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-teal/45 hover:text-ink"
		>
			Back to set
		</a>
	{:else}
		<a
			href="/practice/custom"
			class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
		>
			Build another set →
		</a>
	{/if}
</div>
