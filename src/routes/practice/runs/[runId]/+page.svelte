<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount, untrack } from 'svelte';
	import MathMd from '#lib/components/MathMd.svelte';
	import PaperAnswerInput from '#lib/components/PaperAnswerInput.svelte';
	import { isPaperAnswerPresent } from '#lib/paper-score';
	import {
		practiceRunItemLabel,
		practiceRunModeLabel
	} from '#lib/practice-run';
	import { topicLabel } from '#lib/topic';
	import type {
		PaperAnswerMap,
		PaperResponse,
		PracticeRunQuestion,
		PracticeRunSession
	} from '#lib/types';

	let {
		data
	}: {
		data: { run: PracticeRunSession };
	} = $props();

	const run = untrack(() => data.run);
	const questions = run.questions;
	const indexById = new Map(questions.map((question, index) => [question.itemId, index]));
	const questionGroups = (() => {
		const groups: Array<{
			problemId: string;
			number: number;
			year: number;
			questions: PracticeRunQuestion[];
		}> = [];
		for (const question of questions) {
			const last = groups.at(-1);
			if (last && last.problemId === question.problemId) {
				last.questions.push(question);
			} else {
				groups.push({
					problemId: question.problemId,
					number: question.number,
					year: question.year,
					questions: [question]
				});
			}
		}
		return groups;
	})();

	let answers = $state<PaperAnswerMap>({ ...run.answers });
	let current = $state(0);
	let remaining = $state(run.remainingSeconds);
	let saving = $state(false);
	let savedAt = $state<Date | null>(null);
	let submitting = $state(false);
	let submitted = $state(false);
	let autoSubmitted = $state(false);
	let trouble = $state('');
	let saveTimer: ReturnType<typeof setTimeout> | null = null;
	let submitDialog = $state<HTMLDialogElement | null>(null);

	const currentQuestion = $derived(questions[current] ?? questions[0]);
	const currentResponse = $derived(
		currentQuestion ? (answers[currentQuestion.itemId] ?? null) : null
	);
	const answeredCount = $derived(
		questions.filter((question) => isPaperAnswerPresent(answers[question.itemId])).length
	);
	const unansweredCount = $derived(questions.length - answeredCount);
	const progress = $derived(
		questions.length === 0 ? 0 : Math.round((answeredCount / questions.length) * 100)
	);
	const saveLabel = $derived(saving ? 'Saving…' : savedAt ? 'Saved' : 'Autosave on');

	function isAnswered(itemId: string): boolean {
		return isPaperAnswerPresent(answers[itemId]);
	}

	function setAnswer(itemId: string, next: PaperResponse) {
		answers = { ...answers, [itemId]: next };
		scheduleSave();
	}

	function scheduleSave() {
		if (saveTimer) clearTimeout(saveTimer);
		saveTimer = setTimeout(() => {
			saveTimer = null;
			void saveNow();
		}, 650);
	}

	async function saveNow() {
		if (saving) {
			scheduleSave();
			return;
		}
		saving = true;
		try {
			const response = await fetch(`/api/practice-runs/${run.id}`, {
				method: 'PUT',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ answers })
			});
			if (!response.ok) throw new Error('The answers could not be saved just now.');
			savedAt = new Date();
			trouble = '';
		} catch (error) {
			trouble = `${(error as Error).message} The answers in this tab will still be submitted with the run.`;
		} finally {
			saving = false;
		}
	}

	function requestSubmit() {
		if (submitting || submitted || !submitDialog) return;
		if (!submitDialog.open) submitDialog.showModal();
	}

	function closeSubmitDialog() {
		if (submitting) return;
		submitDialog?.close();
	}

	async function confirmSubmit() {
		submitDialog?.close();
		await submit();
	}

	async function submit(auto = false) {
		if (submitting || submitted) return;
		if (auto) {
			if (autoSubmitted) return;
			autoSubmitted = true;
		}

		if (saveTimer) {
			clearTimeout(saveTimer);
			saveTimer = null;
		}
		submitted = true;
		submitting = true;
		trouble = '';
		try {
			const response = await fetch(`/api/practice-runs/${run.id}/submit`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ answers })
			});
			if (!response.ok) throw new Error('The timed run could not be submitted just now.');
			await goto(`/practice/runs/${run.id}/result`);
		} catch (error) {
			submitted = false;
			trouble = (error as Error).message;
		} finally {
			submitting = false;
		}
	}

	function formatRemaining(value: number): string {
		const minutes = Math.floor(value / 60);
		const seconds = value % 60;
		return `${minutes}:${String(seconds).padStart(2, '0')}`;
	}

	function goToQuestion(index: number) {
		current = Math.max(0, Math.min(questions.length - 1, index));
	}

	function nextUnanswered() {
		const after = questions.findIndex(
			(question, index) => index > current && !isAnswered(question.itemId)
		);
		if (after >= 0) {
			goToQuestion(after);
			return;
		}
		const wrap = questions.findIndex((question) => !isAnswered(question.itemId));
		if (wrap >= 0) goToQuestion(wrap);
	}

	onMount(() => {
		const tick = () => {
			remaining = Math.max(
				0,
				Math.floor((Date.parse(run.expiresAt) - Date.now()) / 1000)
			);
			if (remaining <= 0) void submit(true);
		};
		tick();
		const timer = setInterval(tick, 1000);
		return () => {
			clearInterval(timer);
			if (saveTimer) clearTimeout(saveTimer);
		};
	});
</script>

<svelte:head>
	<title>Timed run · {run.setTitle} — The Quiet Ladder</title>
</svelte:head>

<div class="sticky top-2 z-30 rounded-2xl border border-amber/35 bg-paper/95 p-3 shadow-sm backdrop-blur sm:p-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="min-w-0">
			<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">
				{practiceRunModeLabel(run.includeWarmups)} · practice estimate
			</p>
			<p class="mt-0.5 text-sm font-semibold text-ink">
				Question {current + 1} of {questions.length}
				<span class="font-normal text-ink-faint">· {answeredCount} answered</span>
			</p>
		</div>
		<div class="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:flex-nowrap sm:justify-end sm:gap-3">
			<div class="text-right">
				<p class="text-[0.6rem] uppercase tracking-[0.14em] text-ink-faint">Time left</p>
				<p class="font-mono text-lg font-semibold tabular-nums {remaining < 600 ? 'text-amber' : 'text-ink'}">
					{formatRemaining(remaining)}
				</p>
			</div>
			<button
				type="button"
				onclick={requestSubmit}
				disabled={submitting}
				class="min-h-11 w-full rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
			>
				{submitting ? 'Submitting…' : 'Finish run'}
			</button>
		</div>
	</div>
	<div class="mt-3 h-1.5 overflow-hidden rounded-full bg-sand">
		<div class="h-full rounded-full bg-teal transition-[width] duration-300" style={`width: ${progress}%`}></div>
	</div>
	<div class="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[0.68rem] text-ink-faint">
		<span>{saveLabel}</span>
		<span>{run.setTitle}</span>
	</div>
</div>

{#if remaining <= 0}
	<div class="mt-3 rounded-xl border border-amber/40 bg-amber-soft/25 p-3 text-sm text-ink-soft">
		Time is up. The run is being submitted with the answers saved so far.
	</div>
{/if}
{#if trouble}
	<div class="mt-3 rounded-xl border border-sand bg-card/80 p-3 text-sm text-ink-soft">{trouble}</div>
{/if}

<div class="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px] lg:items-start">
	<main class="min-w-0">
		{#if currentQuestion}
			<article class="rounded-2xl border border-sand bg-card/85 p-4 shadow-sm sm:p-6">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<p class="text-[0.62rem] uppercase tracking-[0.16em] text-amber-ink">
						{currentQuestion.levelLabel} · {currentQuestion.year} Q{currentQuestion.number}
					</p>
					<span class="rounded-full border border-sand-deep px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">
						{isAnswered(currentQuestion.itemId) ? 'Answered' : 'Blank'}
					</span>
				</div>
				<p class="mt-2 text-xs text-ink-faint">{topicLabel(currentQuestion.topic)}</p>
				<div class="question-prompt mt-3 rounded-2xl border border-sand border-l-4 border-l-amber/70 bg-paper/80 p-4 text-lg font-medium leading-8 text-ink sm:p-5 sm:text-xl">
					<MathMd source={currentQuestion.prompt_md} />
				</div>
				<div class="mt-4">
					<PaperAnswerInput
						question={currentQuestion}
						response={currentResponse}
						onchange={(next) => setAnswer(currentQuestion.itemId, next)}
					/>
				</div>
			</article>

			<div class="mt-4 flex flex-wrap items-center justify-between gap-2">
				<button
					type="button"
					onclick={() => goToQuestion(current - 1)}
					disabled={current === 0}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
				>
					← Previous
				</button>
				<button
					type="button"
					onclick={nextUnanswered}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:text-ink"
				>
					Next unanswered
				</button>
				<button
					type="button"
					onclick={() => goToQuestion(current + 1)}
					disabled={current >= questions.length - 1}
					class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-4 py-2 text-sm text-paper transition hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-40"
				>
					Next →
				</button>
			</div>
		{:else}
			<p class="rounded-2xl border border-sand bg-card/80 p-5 text-sm text-ink-soft">
				This timed run has no questions.
			</p>
		{/if}
	</main>

	<aside class="rounded-2xl border border-sand bg-card/75 p-4 shadow-sm lg:sticky lg:top-36">
		<div class="flex items-center justify-between gap-2">
			<h2 class="font-serif text-lg text-ink">Question map</h2>
			<span class="text-xs font-bold tabular-nums text-ink-faint">{answeredCount}/{questions.length}</span>
		</div>
		<div class="mt-3 grid gap-3">
			{#each questionGroups as group (group.problemId)}
				<div class="rounded-xl border border-sand bg-paper/50 p-2">
					<p class="text-[0.6rem] uppercase tracking-[0.14em] text-ink-faint">
						{group.year} · Q{group.number}
					</p>
					<div class="mt-1.5 grid grid-cols-4 gap-1.5">
						{#each group.questions as question (question.itemId)}
							{@const index = indexById.get(question.itemId) ?? 0}
							<button
								type="button"
								onclick={() => goToQuestion(index)}
								aria-label="{practiceRunItemLabel(question)} {question.levelLabel}{isAnswered(question.itemId) ? ', answered' : ', blank'}"
								aria-current={index === current ? 'step' : undefined}
								class="grid min-h-10 place-items-center rounded-lg border text-xs font-bold tabular-nums transition {index ===
								current
									? 'border-amber bg-amber text-paper'
									: isAnswered(question.itemId)
										? 'border-teal/45 bg-teal-soft/35 text-teal'
										: 'border-sand bg-paper/60 text-ink-faint hover:border-teal/45'}"
							>
								{question.level === 4 ? '★' : question.level}
							</button>
						{/each}
					</div>
				</div>
			{/each}
		</div>
		<p class="mt-4 text-xs leading-relaxed text-ink-faint">
			No hints or answer checks are shown during the run. The review opens after submission.
		</p>
	</aside>
</div>

<dialog
	bind:this={submitDialog}
	class="m-auto w-[min(92vw,32rem)] max-w-none overflow-hidden rounded-[1.75rem] border border-sand bg-card p-0 text-ink shadow-[0_30px_90px_-24px_rgba(17,24,39,0.6)]"
	aria-labelledby="finish-run-title"
	aria-describedby="finish-run-description"
	onclick={(event) => {
		if (event.target === submitDialog) closeSubmitDialog();
	}}
>
	<div class="max-h-[calc(100dvh-1.5rem)] overflow-y-auto">
		<div class="h-1.5 bg-linear-to-r from-teal via-amber to-sand-deep"></div>
		<div class="p-5 sm:p-7">
			<p class="text-[0.62rem] uppercase tracking-[0.2em] text-amber-ink">Finish run</p>
			<h2 id="finish-run-title" class="mt-1 font-serif text-2xl leading-tight text-ink">
				Ready to submit?
			</h2>
			<p id="finish-run-description" class="mt-4 text-sm leading-relaxed text-ink-soft">
				You have answered <strong class="text-ink">{answeredCount} of {questions.length}</strong>
				items. Once you submit, the answers lock and the review opens.
			</p>
			<div class="mt-4 grid grid-cols-2 gap-2">
				<div class="rounded-xl border border-sand bg-paper/65 p-3">
					<p class="text-[0.58rem] uppercase tracking-[0.12em] text-ink-faint">Answered</p>
					<p class="mt-1 font-serif text-2xl tabular-nums text-ink">
						{answeredCount}<span class="text-sm text-ink-faint">/{questions.length}</span>
					</p>
				</div>
				<div class="rounded-xl border border-sand bg-paper/65 p-3">
					<p class="text-[0.58rem] uppercase tracking-[0.12em] text-ink-faint">Time left</p>
					<p class="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">
						{remaining <= 0 ? 'Time up' : formatRemaining(remaining)}
					</p>
				</div>
			</div>
			{#if unansweredCount > 0}
				<p class="mt-3 rounded-xl border border-amber/35 bg-amber-soft/25 p-3 text-xs leading-relaxed text-amber-ink">
					<strong>{unansweredCount}</strong> item{unansweredCount === 1 ? '' : 's'} will stay blank.
				</p>
			{:else}
				<p class="mt-3 rounded-xl border border-teal/30 bg-teal-soft/25 p-3 text-xs leading-relaxed text-teal">
					Every item has an answer.
				</p>
			{/if}
			<div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<button
					type="button"
					onclick={closeSubmitDialog}
					disabled={submitting}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-teal/45 hover:text-ink disabled:opacity-60"
				>
					Keep working
				</button>
				<button
					type="button"
					onclick={confirmSubmit}
					disabled={submitting}
					class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60"
				>
					{submitting ? 'Submitting…' : 'Finish and open review'}
				</button>
			</div>
		</div>
	</div>
</dialog>
