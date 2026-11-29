<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import Icon from '#lib/components/Icon.svelte';
	import MathMd from '#lib/components/MathMd.svelte';
	import PaperAnswerInput from '#lib/components/PaperAnswerInput.svelte';
	import { isPaperAnswerPresent } from '#lib/paper-score';
	import type { PaperDefinition } from '#lib/papers';
	import type { PaperAnswerMap, PaperResponse, PaperSession } from '#lib/types';

	let {
		data
	}: {
		data: { paper: PaperDefinition; session: PaperSession };
	} = $props();

	const paper = untrack(() => data.paper);
	const session = untrack(() => data.session);
	const questions = session.questions;
	const sections = paper.sections;
	let answers = $state<PaperAnswerMap>({ ...session.answers });
	let current = $state(0);
	let remaining = $state(session.remainingSeconds);
	let saving = $state(false);
	let savedAt = $state<Date | null>(null);
	let submitting = $state(false);
	let submitted = $state(false);
	let autoSubmitted = $state(false);
	let trouble = $state('');
	let saveTimer: ReturnType<typeof setTimeout> | null = null;
	let submitDialog = $state<HTMLDialogElement | null>(null);
	let keepWorkingButton = $state<HTMLButtonElement | null>(null);

	const currentQuestion = $derived(questions[current] ?? questions[0]);
	const currentSection = $derived(
		sections.find((section) => section.id === currentQuestion?.sectionId) ?? sections[0]
	);
	const currentResponse = $derived(
		currentQuestion ? (answers[currentQuestion.problemId] ?? null) : null
	);
	const answeredCount = $derived(
		questions.filter((question) => isPaperAnswerPresent(answers[question.problemId])).length
	);
	const unansweredCount = $derived(questions.length - answeredCount);
	const progress = $derived(
		questions.length === 0 ? 0 : Math.round((answeredCount / questions.length) * 100)
	);
	const saveLabel = $derived(saving ? 'Saving…' : savedAt ? 'Saved' : 'Autosave on');
	const sectionBlocks = sections.map((section) => ({
		...section,
		questions: questions.filter((question) => question.sectionId === section.id)
	}));

	function isAnswered(questionId: string): boolean {
		return isPaperAnswerPresent(answers[questionId]);
	}

	function setAnswer(questionId: string, next: PaperResponse) {
		answers = { ...answers, [questionId]: next };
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
			const response = await fetch(`/api/papers/${paper.id}/sessions/${session.id}`, {
				method: 'PUT',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ answers })
			});
			if (!response.ok) throw new Error('The answers could not be saved just now.');
			savedAt = new Date();
			trouble = '';
		} catch (err) {
			trouble = `${(err as Error).message} The answers in this tab will still be submitted with your test.`;
		} finally {
			saving = false;
		}
	}

	function requestSubmit() {
		if (submitting || submitted || !submitDialog) return;
		if (!submitDialog.open) {
			submitDialog.showModal();
			requestAnimationFrame(() => keepWorkingButton?.focus());
		}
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
			const response = await fetch(
				`/api/papers/${paper.id}/sessions/${session.id}/submit`,
				{
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ answers })
				}
			);
			if (!response.ok) throw new Error('The paper could not be submitted just now.');
			await goto(`/papers/${paper.id}/result/${session.id}`);
		} catch (err) {
			submitted = false;
			trouble = (err as Error).message;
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
			(question, index) => index > current && !isAnswered(question.problemId)
		);
		if (after >= 0) {
			goToQuestion(after);
			return;
		}
		const wrap = questions.findIndex((question) => !isAnswered(question.problemId));
		if (wrap >= 0) goToQuestion(wrap);
	}

	onMount(() => {
		const tick = () => {
			remaining = Math.max(
				0,
				Math.floor((Date.parse(session.expiresAt) - Date.now()) / 1000)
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
	<title>Real test · {paper.shortTitle} — The Quiet Ladder</title>
</svelte:head>

<div class="sticky top-2 z-30 rounded-2xl border border-amber/35 bg-paper/95 p-3 shadow-sm backdrop-blur sm:p-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="min-w-0">
			<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">
				{paper.shortTitle} · exam simulation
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
				title="Submit the paper and open the report"
				class="min-h-11 w-full rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
			>
				{submitting ? 'Submitting…' : 'Finish test'}
			</button>
		</div>
	</div>
	<div class="mt-3 h-1.5 overflow-hidden rounded-full bg-sand">
		<div class="h-full rounded-full bg-teal transition-[width] duration-300" style={`width: ${progress}%`}></div>
	</div>
	<div class="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[0.68rem] text-ink-faint">
		<span>{saveLabel}</span>
		<span>{currentSection?.label}</span>
	</div>
</div>

{#if remaining <= 0}
	<div class="mt-3 rounded-xl border border-amber/40 bg-amber-soft/25 p-3 text-sm text-ink-soft">
		The three-hour window has closed. The paper is being submitted with the answers saved so far.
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
						{currentSection?.label} · Question {currentQuestion.number}
					</p>
					<span class="rounded-full border border-sand-deep px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">
						{isAnswered(currentQuestion.problemId) ? 'Answered' : 'Blank'}
					</span>
				</div>
				<div class="question-prompt mt-3 rounded-2xl border border-sand border-l-4 border-l-amber/70 bg-paper/80 p-4 text-lg font-medium leading-8 text-ink sm:p-5 sm:text-xl">
					<MathMd source={currentQuestion.prompt_md} />
				</div>
				<div class="mt-4">
					<PaperAnswerInput
						question={currentQuestion}
						response={currentResponse}
						onchange={(next) => setAnswer(currentQuestion.problemId, next)}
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
				This paper has no public questions yet.
			</p>
		{/if}
	</main>

	<aside class="rounded-2xl border border-sand bg-card/75 p-4 shadow-sm lg:sticky lg:top-36">
		<div class="flex items-center justify-between gap-2">
			<h2 class="font-serif text-lg text-ink">Question map</h2>
			<span class="text-xs font-bold tabular-nums text-ink-faint">{answeredCount}/{questions.length}</span>
		</div>
		<div class="mt-3 grid gap-4">
			{#each sectionBlocks as section (section.id)}
				<div>
					<p class="text-[0.6rem] uppercase tracking-[0.14em] text-ink-faint">{section.label}</p>
					<div class="mt-1.5 grid grid-cols-5 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
						{#each section.questions as question (question.problemId)}
							{@const index = questions.findIndex((item) => item.problemId === question.problemId)}
							<button
								type="button"
								onclick={() => goToQuestion(index)}
								aria-label={`Question ${question.number}${isAnswered(question.problemId) ? ', answered' : ', blank'}`}
								aria-current={index === current ? 'step' : undefined}
								class="grid min-h-11 min-w-11 place-items-center rounded-lg border text-xs font-bold tabular-nums transition {index ===
								current
									? 'border-amber bg-amber text-paper'
									: isAnswered(question.problemId)
										? 'border-teal/45 bg-teal-soft/35 text-teal'
										: 'border-sand bg-paper/60 text-ink-faint hover:border-teal/45'}"
							>
								{question.number}
							</button>
						{/each}
					</div>
				</div>
			{/each}
		</div>
		<p class="mt-4 text-xs leading-relaxed text-ink-faint">
			No hints or answer checks are shown during the test. The review opens after submission.
		</p>
	</aside>
</div>

<dialog
	bind:this={submitDialog}
	class="paper-finish-dialog m-auto w-[min(92vw,32rem)] max-w-none overflow-hidden rounded-[1.75rem] border border-sand bg-card p-0 text-ink shadow-[0_30px_90px_-24px_rgba(17,24,39,0.6)]"
	aria-labelledby="finish-test-title"
	aria-describedby="finish-test-description"
	onclick={(event) => {
		if (event.target === submitDialog) closeSubmitDialog();
	}}
>
	<div class="max-h-[calc(100dvh-1.5rem)] overflow-y-auto">
		<div class="h-1.5 bg-linear-to-r from-teal via-amber to-sand-deep"></div>
		<div class="relative p-5 sm:p-7">
			<button
				type="button"
				onclick={closeSubmitDialog}
				disabled={submitting}
				aria-label="Keep working"
				class="absolute right-2 top-3 grid min-h-11 min-w-11 place-items-center rounded-full text-ink-faint transition hover:bg-paper-deep hover:text-ink disabled:opacity-50"
			>
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
					<path d="m6 6 12 12M18 6 6 18" />
				</svg>
			</button>

			<div class="flex items-start gap-3 pr-9">
				<span class="grid size-12 shrink-0 place-items-center rounded-2xl border border-teal/25 bg-teal-soft/45 text-teal shadow-sm">
					<Icon name="check" size={24} />
				</span>
				<div>
					<p class="text-[0.62rem] uppercase tracking-[0.2em] text-amber-ink">Finish paper</p>
					<h2 id="finish-test-title" class="mt-1 font-serif text-2xl leading-tight text-ink">
						Ready to finish?
					</h2>
				</div>
			</div>

			<p id="finish-test-description" class="mt-4 text-sm leading-relaxed text-ink-soft">
				You have answered <strong class="text-ink">{answeredCount} of {questions.length}</strong> questions.
				Once you submit, the answers lock and the report opens.
			</p>

			<div class="mt-4 grid grid-cols-2 gap-2">
				<div class="rounded-xl border border-sand bg-paper/65 p-3">
					<p class="text-[0.58rem] uppercase tracking-[0.12em] text-ink-faint">Answered</p>
					<p class="mt-1 font-serif text-2xl tabular-nums text-ink">
						{answeredCount}<span class="text-sm text-ink-faint">/{questions.length}</span>
					</p>
				</div>
				<div
					class="rounded-xl border p-3 {remaining < 600
						? 'border-amber/40 bg-amber-soft/20'
						: 'border-sand bg-paper/65'}"
				>
					<p class="text-[0.58rem] uppercase tracking-[0.12em] text-ink-faint">
						{remaining <= 0 ? 'Time' : 'Time left'}
					</p>
					<p class="mt-1 font-mono text-xl font-semibold tabular-nums {remaining < 600 ? 'text-amber-ink' : 'text-ink'}">
						{remaining <= 0 ? 'Time up' : formatRemaining(remaining)}
					</p>
				</div>
			</div>

			{#if unansweredCount > 0}
				<p class="mt-3 rounded-xl border border-amber/35 bg-amber-soft/25 p-3 text-xs leading-relaxed text-amber-ink">
					<strong>{unansweredCount}</strong> question{unansweredCount === 1 ? '' : 's'} will stay blank.
					You can choose “Keep working” to go back.
				</p>
			{:else}
				<p class="mt-3 rounded-xl border border-teal/30 bg-teal-soft/25 p-3 text-xs leading-relaxed text-teal">
					Every question has an answer. Lovely work.
				</p>
			{/if}

			<div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<button
					bind:this={keepWorkingButton}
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
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60"
				>
					<Icon name="check" size={16} />
					{submitting ? 'Submitting…' : 'Finish and open report'}
				</button>
			</div>

			<p class="mt-3 text-center text-[0.66rem] leading-relaxed text-ink-faint">
				{remaining <= 0
					? 'The three-hour window is closed. Your saved answers will be submitted.'
					: 'You can come back and change answers until you submit.'}
			</p>
		</div>
	</div>
</dialog>
