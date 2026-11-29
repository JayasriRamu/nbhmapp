<script lang="ts">
	import { untrack } from 'svelte';
	import MathMd from '#lib/components/MathMd.svelte';
	import PaperTopicReport from '#lib/components/PaperTopicReport.svelte';
	import { isPaperAnswerPresent } from '#lib/paper-score';
	import type { PaperDefinition } from '#lib/papers';
	import type { AnswerPayload, PaperResult, PaperReviewItem } from '#lib/types';

	let {
		data
	}: {
		data: { paper: PaperDefinition; result: PaperResult };
	} = $props();

	const paper = untrack(() => data.paper);
	const result = untrack(() => data.result);

	function formatDuration(seconds: number): string {
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.floor((seconds % 3600) / 60);
		return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
	}

	function marksLabel(marks: number): string {
		return marks > 0 ? `+${marks}` : String(marks);
	}

	function answerText(item: PaperReviewItem): string {
		if (!item.response || !isPaperAnswerPresent(item.response)) return 'Not attempted';
		if (item.kind === 'true_false_pair' && item.assertionResults) {
			return item.assertionResults
				.map((entry, index) => {
					const label = entry.response === null ? 'blank' : entry.response ? 'True' : 'False';
					return `(${String.fromCharCode(97 + index)}) ${label}`;
				})
				.join(' · ');
		}
		if (item.response.optionId) {
			const option = item.options?.find((candidate) => candidate.id === item.response?.optionId);
			return option ? `${option.id}. ${option.text_md}` : item.response.optionId;
		}
		if (Array.isArray(item.response.value)) {
			return item.response.value
				.map((entry) => (entry === null ? 'blank' : String(entry)))
				.join(', ');
		}
		return item.response.value === null || item.response.value === undefined
			? 'Not attempted'
			: String(item.response.value);
	}

	function correctText(answer: AnswerPayload): string {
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

	function resultLabel(item: PaperReviewItem): string {
		if (!item.response || !isPaperAnswerPresent(item.response)) return 'Not attempted';
		if (item.isCorrect) return 'Correct';
		if (item.assertionResults?.some((entry) => entry.correct)) return 'Partly there';
		return 'Needs another look';
	}

	const reviewSections = paper.sections.map((section) => ({
		...section,
		items: result.review.filter((item) => item.sectionId === section.id)
	}));

	const reportItems = result.review.map((item) => ({
		number: item.number,
		topic: item.topic,
		solved: item.isCorrect,
		attempted: item.response !== null && isPaperAnswerPresent(item.response)
	}));
</script>

<svelte:head>
	<title>Test result · {paper.shortTitle} — The Quiet Ladder</title>
</svelte:head>

<a
	href={`/papers/${paper.id}`}
	class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
>
	← {paper.shortTitle}
</a>

<section class="mt-4 max-w-3xl">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Test result</p>
	<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">The paper is marked.</h1>
	<p class="mt-2 text-sm leading-relaxed text-ink-soft">
		You attempted {result.attempted} of {result.total} questions in
		{formatDuration(result.timeUsedSeconds)}. The review below keeps your answer beside the official
		answer and the explanation.
	</p>
</section>

<section class="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Scores">
	<div class="rounded-3xl border border-teal/35 bg-teal-soft/25 p-5 shadow-sm">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-teal">M-Score</p>
		<p class="mt-1 font-serif text-4xl tabular-nums text-ink">{result.mScore}</p>
		<p class="mt-1 text-xs text-ink-soft">out of {result.maxMScore}</p>
	</div>
	<div class="rounded-3xl border border-amber/35 bg-amber-soft/25 p-5 shadow-sm">
		<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">D-Score</p>
		<p class="mt-1 font-serif text-4xl tabular-nums text-ink">{result.dScore}</p>
		<p class="mt-1 text-xs text-ink-soft">out of {result.maxDScore}</p>
	</div>
</section>

<section class="mt-4 rounded-2xl border border-sand bg-card/75 p-4 shadow-sm" aria-label="Section scores">
	<div class="grid gap-2 sm:grid-cols-2">
		{#each result.sections as section (section.id)}
			<div class="rounded-xl border border-sand bg-paper/60 p-3">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<p class="text-sm font-semibold text-ink">{section.label}</p>
					<p class="text-sm font-bold tabular-nums text-ink">{section.marks} / {section.maxMarks}</p>
				</div>
				<p class="mt-1 text-xs text-ink-soft">
					{section.correct} fully correct · {section.attempted} attempted · {section.total} questions
				</p>
			</div>
		{/each}
	</div>
	<p class="mt-3 text-xs leading-relaxed text-ink-faint">
		M-Score = m1 + m2 + d1 + d2. D-Score = m1 + m2 + 1.5 × (d1 + d2). True/false marks follow the
		official +2 / −2 / 0 rule.
	</p>
</section>

<div class="mt-4">
	<PaperTopicReport
		items={reportItems}
		title="Solved, attempted, and untouched subjects."
		intro="Solved means fully correct. Attempted means an answer was recorded. The pie and bars stay open by default; switch to Table for question numbers and subtopics."
	/>
</div>

<section class="mt-8" aria-labelledby="review-heading">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Question review</p>
			<h2 id="review-heading" class="mt-1 font-serif text-2xl text-ink">One question at a time.</h2>
		</div>
		<a
			href={`/papers/${paper.id}/test`}
			class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:text-ink"
		>
			Take it again
		</a>
	</div>

	<div class="mt-5 grid gap-6">
		{#each reviewSections as section (section.id)}
			<section aria-labelledby={`review-${section.id}`}>
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 id={`review-${section.id}`} class="font-serif text-lg text-ink">{section.label}</h3>
					<span class="text-xs text-ink-faint">{section.items.length} questions</span>
				</div>
				<div class="mt-2 grid gap-2">
					{#each section.items as item (item.problemId)}
						<details class="group rounded-xl border border-sand bg-card/80 p-3 shadow-sm">
							<summary class="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-3">
								<span class="grid size-9 shrink-0 place-items-center rounded-full border border-sand-deep bg-paper font-bold tabular-nums text-ink-soft">
									{item.number}
								</span>
								<span class="min-w-0 flex-1">
									<span class="block truncate text-sm font-semibold text-ink">{item.title}</span>
									<span class="block text-xs text-ink-faint">{resultLabel(item)}</span>
								</span>
								<span class="rounded-full border px-2.5 py-1 text-xs font-bold tabular-nums {item.marks > 0
									? 'border-teal/40 bg-teal-soft/30 text-teal'
									: item.marks < 0
										? 'border-amber/40 bg-amber-soft/30 text-amber-ink'
										: 'border-sand-deep bg-paper text-ink-faint'}">
									{marksLabel(item.marks)} / {item.maxMarks}
								</span>
								<span class="text-ink-faint transition group-open:rotate-180" aria-hidden="true">⌄</span>
							</summary>

							<div class="mt-3 grid gap-3 border-t border-sand pt-3">
								<div class="rounded-xl bg-paper/60 p-3 text-sm leading-relaxed text-ink">
									<MathMd source={item.prompt_md} />
								</div>
								{#if item.assertionResults}
									<div class="grid gap-2">
										{#each item.assertionResults as assertion (assertion.index)}
											<div class="rounded-xl border border-sand bg-paper/55 p-3 text-sm text-ink-soft">
												<div class="font-medium text-ink">
													({String.fromCharCode(97 + assertion.index)})
													<MathMd source={item.assertions?.[assertion.index]?.text_md ?? ''} inline />
												</div>
												<p class="mt-1 text-xs">
													Your mark: {assertion.response === null
														? 'blank'
														: assertion.response
															? 'True'
															: 'False'}
													<span class="ml-2 font-semibold {assertion.correct ? 'text-teal' : 'text-amber-ink'}">
														{marksLabel(assertion.marks)}
													</span>
												</p>
											</div>
										{/each}
									</div>
								{/if}
								<div class="grid gap-2 sm:grid-cols-2">
									<div class="rounded-xl border border-sand bg-paper/55 p-3">
										<p class="text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">Your answer</p>
										<p class="mt-1 text-sm text-ink">{answerText(item)}</p>
									</div>
									<div class="rounded-xl border border-teal/25 bg-teal-soft/20 p-3">
										<p class="text-[0.62rem] uppercase tracking-[0.12em] text-teal">Official answer</p>
										<div class="mt-1 text-sm text-ink">
											<MathMd source={item.officialAnswerMd || correctText(item.correctAnswer)} />
										</div>
									</div>
								</div>
								<div class="rounded-xl border border-sand bg-paper/55 p-3 text-sm leading-relaxed text-ink-soft">
									<p class="text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">Why</p>
									<div class="mt-1"><MathMd source={item.explanationMd} /></div>
								</div>
								<a
									href={`/problem/${item.problemId}`}
									class="inline-flex min-h-11 items-center justify-center justify-self-start rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:text-ink"
								>
									Open this question in the ladder
								</a>
							</div>
						</details>
					{/each}
				</div>
			</section>
		{/each}
	</div>
</section>

<section class="mt-8 rounded-2xl border border-sand bg-card/70 p-4 text-sm leading-relaxed text-ink-soft">
	<p>
		This attempt is stored separately from the ladder. Your sparks, cleared levels, and angle notes
		are unchanged. Practice the paper whenever you want a calmer pass through the same questions.
	</p>
	<div class="mt-3 flex flex-wrap gap-2">
		<a
			href={`/papers/${paper.id}/practice`}
			class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper transition hover:bg-teal/90"
		>
			Practice the paper
		</a>
		<a
			href="/papers"
			class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:text-ink"
		>
			Back to past papers
		</a>
	</div>
</section>
