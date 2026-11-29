<script lang="ts">
	import { untrack } from 'svelte';
	import type {
		AngleFinishResult,
		PracticeCheckResult,
		PracticeResponse,
		PublicPracticeSet
	} from '#lib/types';
	import MathMd from './MathMd.svelte';
	import VisualAnchor from './VisualAnchor.svelte';

	let {
		practice,
		problemId,
		level,
		onreturn
	}: {
		practice: PublicPracticeSet;
		problemId: string;
		level: number;
		onreturn?: () => void;
	} = $props();

	let set = $state(untrack(() => practice));
	let activeQuestionIndex = $state(0);
	let picks = $state<Record<string, PracticeResponse>>({});
	let results = $state<Record<string, PracticeCheckResult>>({});
	let hintLevels = $state<Record<string, number>>({});
	let awarded = $state<Record<string, 'independent' | 'guided'>>({});
	let checking = $state(false);
	let loadingAngle = $state(false);
	let trouble = $state('');
	let showFinish = $state(false);
	let finishPick = $state<PracticeResponse>({});
	let finishResult = $state<AngleFinishResult | null>(null);
	let finishChecking = $state(false);
	let ratingSent = $state(false);
	let angleHistory = $state<string[]>([]);

	const angle = $derived(set.angle);
	const questionCount = $derived(set.questions.length);
	const activeQuestion = $derived(set.questions[activeQuestionIndex] ?? set.questions[0]);
	const activeHintLevel = $derived(
		activeQuestion ? (hintLevels[activeQuestion.id] ?? 0) : 0
	);
	const solvedCount = $derived(Object.keys(awarded).length);
	const independentCount = $derived(
		Object.values(awarded).filter((value) => value === 'independent').length
	);
	const guidedCount = $derived(
		Object.values(awarded).filter((value) => value === 'guided').length
	);
	const hintsUsed = $derived(
		Object.values(hintLevels).reduce((total, value) => total + value, 0)
	);
	const allSolved = $derived(questionCount > 0 && solvedCount >= questionCount);
	const completed = $derived(allSolved || finishResult?.isCorrect === true);

	function previousQuestion() {
		activeQuestionIndex = Math.max(0, activeQuestionIndex - 1);
	}

	function nextQuestion() {
		activeQuestionIndex = Math.min(questionCount - 1, activeQuestionIndex + 1);
	}

	function choose(questionId: string, response: PracticeResponse) {
		if (results[questionId]) return;
		picks = { ...picks, [questionId]: response };
	}

	function hasPick(questionId: string): boolean {
		const response = picks[questionId];
		if (!response) return false;
		if (response.optionId) return true;
		return Array.isArray(response.value)
			? response.value.length > 0
			: response.value !== undefined && String(response.value).trim() !== '';
	}

	async function check() {
		const question = activeQuestion;
		if (!question || !hasPick(question.id) || results[question.id] || checking) return;
		checking = true;
		trouble = '';
		try {
			const response = await fetch('/api/practice/check', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					problemId,
					level,
					questionId: question.id,
					optionId: picks[question.id]?.optionId,
					value: picks[question.id]?.value
				})
			});
			if (!response.ok) throw new Error('That problem could not be checked just now.');
			const payload = (await response.json()) as PracticeCheckResult;
			results = { ...results, [question.id]: payload };
			if (payload.isCorrect && !awarded[question.id]) {
				awarded = {
					...awarded,
					[question.id]: (hintLevels[question.id] ?? 0) > 0 ? 'guided' : 'independent'
				};
			}
		} catch (error) {
			trouble = (error as Error).message;
		} finally {
			checking = false;
		}
	}

	function retry(questionId: string) {
		const nextPicks = { ...picks };
		const nextResults = { ...results };
		delete nextPicks[questionId];
		delete nextResults[questionId];
		picks = nextPicks;
		results = nextResults;
	}

	function revealHint() {
		if (!activeQuestion || activeHintLevel >= 3) return;
		hintLevels = { ...hintLevels, [activeQuestion.id]: activeHintLevel + 1 };
	}

	function chooseFinish(response: PracticeResponse) {
		if (finishResult) return;
		finishPick = response;
	}

	function hasFinishPick(): boolean {
		if (finishPick.optionId) return true;
		return finishPick.value !== undefined && String(finishPick.value).trim() !== '';
	}

	async function checkFinish() {
		if (!angle || !hasFinishPick() || finishChecking) return;
		finishChecking = true;
		trouble = '';
		try {
			const response = await fetch('/api/practice/finish', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					problemId,
					angleId: angle.id,
					optionId: finishPick.optionId,
					value: finishPick.value,
					hintsUsed,
					independentCorrect: independentCount,
					guidedCorrect: guidedCount
				})
			});
			if (!response.ok) throw new Error('That last move could not be checked just now.');
			finishResult = (await response.json()) as AngleFinishResult;
		} catch (error) {
			trouble = (error as Error).message;
		} finally {
			finishChecking = false;
		}
	}

	async function tryAnotherAngle() {
		if (!angle || loadingAngle) return;
		loadingAngle = true;
		trouble = '';
		try {
			const response = await fetch('/api/practice/next', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					problemId,
					level,
					angleId: angle.id,
					excludeAngleIds: [...new Set([...angleHistory, angle.id])]
				})
			});
			if (response.status === 404) {
				trouble = 'You have visited every follow-up set here. Take another look at the clue, or try the Masterstroke again.';
				return;
			}
			if (!response.ok) throw new Error('Another follow-up set could not be opened just now.');
			const payload = (await response.json()) as PublicPracticeSet;
			angleHistory = [...new Set([...angleHistory, angle.id])];
			set = payload;
			activeQuestionIndex = 0;
			picks = {};
			results = {};
			hintLevels = {};
			awarded = {};
			showFinish = false;
			finishPick = {};
			finishResult = null;
			finishChecking = false;
			ratingSent = false;
		} catch (error) {
			trouble = (error as Error).message;
		} finally {
			loadingAngle = false;
		}
	}

	async function rate(value: 1 | 2 | 3 | null) {
		if (!angle || ratingSent) return;
		ratingSent = true;
		if (value === null) return;
		try {
			await fetch('/api/practice/rating', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ problemId, angleId: angle.id, rating: value })
			});
		} catch {
			// A rating is optional; a failed save must never block the path.
		}
	}

	function carryBack() {
		onreturn?.();
	}
</script>

{#if angle}
	<section
		class="mt-5 rounded-2xl border border-amber/35 bg-amber-soft/15 p-4"
		aria-labelledby="angle-headline"
	>
		<div class="flex flex-wrap items-center justify-between gap-2">
			<span
				class="inline-flex items-center justify-center rounded-full bg-amber px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-paper"
			>
				The next stage
			</span>
			<span class="text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint">
				Set {angle.index + 1} of {angle.count} · 3 questions
			</span>
		</div>

		<h3 id="angle-headline" class="mt-2 font-serif text-xl text-ink">
			<MathMd source={angle.label_md} inline />
		</h3>
		<div class="mt-1 text-sm leading-relaxed text-ink-soft">
			<MathMd source={angle.why_md} />
		</div>
		<div class="mt-1 text-xs leading-relaxed text-ink-faint">
			<MathMd source={angle.source_md} />
		</div>
		<p class="mt-2 text-xs leading-relaxed text-ink-faint">
			Three concept-specific follow-ups. Work them at your own pace, then carry the idea back
			to the Masterstroke.
		</p>

		<div class="mt-3 flex flex-wrap items-center gap-2 text-[0.68rem]">
			<span class="rounded-full border border-sand-deep bg-paper px-2.5 py-1 text-ink-soft">
				{solvedCount} / {questionCount} problems rebuilt
			</span>
			<span class="rounded-full border border-sand-deep bg-paper px-2.5 py-1 text-ink-soft">
				{independentCount} on your own · {guidedCount} with a nudge
			</span>
			{#if hintsUsed > 0}
				<span class="rounded-full border border-amber/35 bg-amber-soft/25 px-2.5 py-1 text-amber-ink">
					{hintsUsed} nudge{hintsUsed === 1 ? '' : 's'} used
				</span>
			{/if}
		</div>

		{#if trouble}
			<p class="mt-3 rounded-lg border border-amber/35 bg-amber-soft/20 p-2.5 text-sm text-amber-ink" aria-live="polite">
				{trouble}
			</p>
		{/if}

		{#if completed}
			<div class="mt-4 rounded-xl border border-teal/35 bg-teal-soft/25 p-4" aria-live="polite">
				<p class="font-serif text-lg text-ink">
					{allSolved ? 'This next stage is clear.' : 'You rebuilt the next stage with guidance.'}
				</p>
				<p class="mt-1 text-sm leading-relaxed text-ink-soft">
					{solvedCount} of {questionCount} problems rebuilt: {independentCount} on your own,
					{guidedCount} with a nudge.
					{#if finishResult?.isCorrect}
						The last move is finished.
					{:else}
						No last move was needed.
					{/if}
				</p>
				{#if finishResult?.isCorrect}
					<div class="mt-2 text-sm leading-relaxed text-ink-soft">
						<MathMd source={finishResult.explanation_md} />
					</div>
				{/if}
				<div class="mt-3 flex flex-wrap items-center gap-2">
					<button
						type="button"
						onclick={carryBack}
						class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
					>
						Carry this back to the Masterstroke
					</button>
					<button
						type="button"
						onclick={tryAnotherAngle}
						disabled={loadingAngle}
						class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep px-4 py-2 text-sm text-ink-soft transition hover:bg-paper disabled:opacity-60"
					>
						{loadingAngle ? 'Looking for another set…' : 'Try a different next stage'}
					</button>
				</div>

				<div class="mt-4 border-t border-teal/20 pt-3">
					{#if ratingSent}
						<p class="text-xs text-ink-faint">Thank you. The note is optional and stays quiet.</p>
					{:else}
						<p class="text-xs uppercase tracking-[0.12em] text-ink-faint">
							Did this next stage land? Optional
						</p>
						<div class="mt-2 flex flex-wrap gap-2">
							<button
								type="button"
								onclick={() => rate(1)}
								class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep px-3 py-1.5 text-xs text-ink-soft transition hover:bg-paper"
							>
								Not for me
							</button>
							<button
								type="button"
								onclick={() => rate(2)}
								class="inline-flex min-h-11 items-center justify-center rounded-full border border-teal/35 bg-teal-soft/20 px-3 py-1.5 text-xs text-ink-soft transition hover:bg-teal-soft/40"
							>
								It helped
							</button>
							<button
								type="button"
								onclick={() => rate(3)}
								class="inline-flex min-h-11 items-center justify-center rounded-full border border-amber/40 bg-amber-soft/30 px-3 py-1.5 text-xs text-amber-ink transition hover:bg-amber-soft/50"
							>
								I enjoyed it
							</button>
							<button
								type="button"
								onclick={() => rate(null)}
								class="inline-flex min-h-11 items-center justify-center px-2 py-1.5 text-xs text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
							>
								Skip
							</button>
						</div>
					{/if}
				</div>
			</div>
		{:else}
			<div class="mt-3 flex items-center justify-between gap-3">
				<button
					type="button"
					onclick={previousQuestion}
					disabled={activeQuestionIndex === 0}
					aria-label="Previous follow-up question"
					class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand-deep bg-paper text-xl leading-none text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-35"
				>
					<span aria-hidden="true">&lt;</span>
				</button>

				<div class="min-w-0 text-center">
					<p class="text-[0.68rem] uppercase tracking-[0.16em] text-ink-faint" aria-live="polite">
						Problem {activeQuestionIndex + 1} of {questionCount}
					</p>
					<div class="mt-2 flex items-center justify-center gap-1.5" aria-hidden="true">
						{#each set.questions as item, index (item.id)}
							<span
								class="h-1.5 rounded-full transition-all {index === activeQuestionIndex
									? 'w-5 bg-amber'
									: awarded[item.id]
										? 'w-3 bg-teal'
										: 'w-1.5 bg-sand-deep'}"
							></span>
						{/each}
					</div>
				</div>

				<button
					type="button"
					onclick={nextQuestion}
					disabled={activeQuestionIndex === questionCount - 1}
					aria-label="Next follow-up question"
					class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand-deep bg-paper text-xl leading-none text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-35"
				>
					<span aria-hidden="true">&gt;</span>
				</button>
			</div>

			{#if activeQuestion}
				{@const question = activeQuestion}
				{@const picked = picks[question.id]}
				{@const result = results[question.id]}
				{@const kind = question.kind}
				{@const selectedValues = Array.isArray(picked?.value)
					? picked.value.filter((value): value is string => typeof value === 'string')
					: []}

				<article class="mt-3 rounded-xl border border-sand bg-paper/80 p-4">
					<div class="flex flex-wrap items-center gap-2">
						<span class="text-[0.62rem] uppercase tracking-[0.16em] text-amber-ink">
							Problem {activeQuestionIndex + 1}
						</span>
						<span
							class="rounded-full border border-sand-deep px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-ink-faint"
						>
							Concept follow-up
						</span>
						{#if awarded[question.id] === 'guided'}
							<span class="rounded-full bg-amber-soft/40 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-amber-ink">
								Rebuilt with a nudge
							</span>
						{:else if awarded[question.id] === 'independent'}
							<span class="rounded-full bg-teal-soft/40 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-teal">
								On your own
							</span>
						{/if}
					</div>

					<p class="mt-2 text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint">
						Concept: <span class="normal-case tracking-normal text-ink-soft">{question.concept_md}</span>
					</p>

					<div class="mt-3 text-sm leading-relaxed text-ink">
						<MathMd source={question.prompt_md} />
					</div>

					<VisualAnchor visualId={question.visual_id} compact />

					{#if kind === 'mcq'}
						<div class="mt-3 grid gap-2">
							{#each question.options ?? [] as option}
								<button
									type="button"
									disabled={Boolean(result)}
									aria-pressed={picked?.optionId === option.id}
									onclick={() => choose(question.id, { optionId: option.id })}
									class="flex items-start gap-3 rounded-xl border p-3 text-left text-sm transition disabled:opacity-80 {picked?.optionId ===
									option.id
										? 'border-teal bg-teal-soft/40 text-ink'
										: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/40 hover:bg-teal-soft/20'}"
								>
									<span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-sand-deep text-xs text-ink-soft">
										{option.id.toUpperCase()}
									</span>
									<span class="min-w-0">
										<MathMd source={option.text_md} inline />
									</span>
								</button>
							{/each}
						</div>
					{:else if kind === 'true_false'}
						<div class="mt-3 flex flex-wrap gap-2">
							<button
								type="button"
								disabled={Boolean(result)}
								onclick={() => choose(question.id, { value: true })}
								class="inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2 text-sm transition disabled:opacity-70 {picked?.value ===
								true
									? 'border-teal bg-teal-soft/50 text-ink'
									: 'border-sand-deep bg-paper text-ink-soft hover:border-teal/50'}"
							>
								True
							</button>
							<button
								type="button"
								disabled={Boolean(result)}
								onclick={() => choose(question.id, { value: false })}
								class="inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2 text-sm transition disabled:opacity-70 {picked?.value ===
								false
									? 'border-ink/40 bg-sand/70 text-ink'
									: 'border-sand-deep bg-paper text-ink-soft hover:border-teal/50'}"
							>
								False
							</button>
						</div>
					{:else if kind === 'multi_choice'}
						<div class="mt-3 grid gap-2">
							{#each question.options ?? [] as option}
								<label
									class="flex cursor-pointer items-start gap-3 rounded-xl border border-sand bg-paper/70 p-3 text-left text-sm text-ink-soft transition hover:border-teal/40"
								>
									<input
										type="checkbox"
										checked={selectedValues.includes(option.id)}
										disabled={Boolean(result)}
										onchange={() => {
											const next = selectedValues.includes(option.id)
												? selectedValues.filter((value) => value !== option.id)
												: [...selectedValues, option.id];
											choose(question.id, { value: next });
										}}
										class="mt-1 size-4 accent-teal"
									/>
									<span class="min-w-0">
										<span class="mr-1 font-serif text-ink-faint">{option.id.toUpperCase()}.</span>
										<MathMd source={option.text_md} inline />
									</span>
								</label>
							{/each}
						</div>
					{:else}
						<label class="mt-3 block text-sm text-ink-soft">
							Your answer
							<input
								value={typeof picked?.value === 'string' ? picked.value : ''}
								disabled={Boolean(result)}
								inputmode={question.input === 'numeric' ? 'decimal' : 'text'}
								oninput={(event) => choose(question.id, { value: event.currentTarget.value })}
								class="mt-2 block min-h-11 w-full max-w-sm rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal disabled:opacity-70"
								placeholder={question.input === 'numeric' ? 'a number' : 'your answer'}
							/>
						</label>
					{/if}

					{#if hasPick(question.id) && !result}
						<button
							type="button"
							onclick={check}
							disabled={checking}
							class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-60"
						>
							{checking ? 'Checking…' : 'Check this problem'}
						</button>
					{/if}

					{#if result}
						<div
							class="mt-3 rounded-xl border p-3 {result.isCorrect
								? 'border-teal/35 bg-teal-soft/25'
								: 'border-amber/35 bg-amber-soft/20'}"
							aria-live="polite"
						>
							<p class="text-sm text-ink">
								{result.isCorrect
									? 'Yes — that is the right answer.'
									: 'Not quite yet. This follow-up has a nudge, and one small move can finish it.'}
							</p>
							<div class="mt-2 text-sm leading-relaxed text-ink-soft">
								<MathMd source={result.explanation_md} />
							</div>
							<div class="mt-2 text-xs leading-relaxed text-ink-faint">
								<span class="uppercase tracking-[0.12em]">Source</span>
								<div class="mt-1"><MathMd source={result.source_md} /></div>
							</div>
							{#if !result.isCorrect}
								<div class="mt-3 flex flex-wrap items-center gap-2">
									{#if activeHintLevel < 3}
										<button
											type="button"
											onclick={revealHint}
											class="inline-flex min-h-11 items-center justify-center rounded-full border border-amber/40 bg-amber-soft/30 px-4 py-2 text-sm text-amber-ink transition hover:bg-amber-soft/50"
										>
											{activeHintLevel === 0 ? 'Take a nudge' : 'One more nudge'}
										</button>
									{/if}
									<button
										type="button"
										onclick={() => (showFinish = true)}
										class="inline-flex min-h-11 items-center justify-center rounded-full bg-amber px-4 py-2 text-sm text-paper shadow-sm shadow-amber/20 transition hover:bg-amber/90"
									>
										Show me the last bit
									</button>
									<button
										type="button"
										onclick={() => retry(question.id)}
										class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep px-4 py-2 text-sm text-ink-soft transition hover:bg-paper"
									>
										Try this problem again
									</button>
								</div>
							{/if}
						</div>
					{/if}
				</article>
			{/if}

			{#if activeHintLevel > 0 && angle}
				<div class="mt-3 rounded-xl border border-amber/30 bg-amber-soft/15 p-3">
					<p class="text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink">Nudges</p>
					<div class="mt-2 grid gap-2 text-sm leading-relaxed text-ink-soft">
						{#if activeHintLevel >= 1}
							<div class="rounded-lg border border-sand bg-paper/70 p-2.5">
								<MathMd source={angle.guidance.nudge_md} />
							</div>
						{/if}
						{#if activeHintLevel >= 2}
							<div class="rounded-lg border border-sand bg-paper/70 p-2.5">
								<MathMd source={angle.guidance.structure_md} />
							</div>
						{/if}
						{#if activeHintLevel >= 3}
							<div class="rounded-lg border border-sand bg-paper/70 p-2.5">
								<MathMd source={angle.guidance.example_md} />
							</div>
						{/if}
					</div>
				</div>
			{/if}

			{#if showFinish && angle && !finishResult}
				<div class="mt-3 rounded-xl border border-teal/30 bg-teal-soft/15 p-4">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<p class="text-[0.62rem] uppercase tracking-[0.14em] text-teal">One bit to finish</p>
						<span class="text-[0.68rem] text-ink-faint">This completes the next stage, not the Masterstroke.</span>
					</div>
					<div class="mt-2 text-sm leading-relaxed text-ink">
						<MathMd source={angle.finish.prompt_md} />
					</div>

					{#if angle.finish.kind === 'mcq'}
						<div class="mt-3 grid gap-2">
							{#each angle.finish.options ?? [] as option}
								<button
									type="button"
									aria-pressed={finishPick.optionId === option.id}
									onclick={() => chooseFinish({ optionId: option.id })}
									class="flex items-start gap-3 rounded-xl border p-3 text-left text-sm transition {finishPick.optionId ===
									option.id
										? 'border-teal bg-teal-soft/40 text-ink'
										: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/40'}"
								>
									<span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-sand-deep text-xs text-ink-soft">
										{option.id.toUpperCase()}
									</span>
									<span class="min-w-0"><MathMd source={option.text_md} inline /></span>
								</button>
							{/each}
						</div>
					{:else}
						<label class="mt-3 block text-sm text-ink-soft">
							Your last move
							<input
								value={typeof finishPick.value === 'string' ? finishPick.value : ''}
								inputmode={angle.finish.input === 'numeric' ? 'decimal' : 'text'}
								oninput={(event) => chooseFinish({ value: event.currentTarget.value })}
								class="mt-2 block min-h-11 w-full max-w-sm rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal"
								placeholder={angle.finish.input === 'numeric' ? 'a number' : 'your answer'}
							/>
						</label>
					{/if}

					{#if hasFinishPick()}
						<button
							type="button"
							onclick={checkFinish}
							disabled={finishChecking}
							class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-60"
						>
							{finishChecking ? 'Checking the last move…' : 'Finish this next stage'}
						</button>
					{/if}
				</div>
			{/if}

			{#if finishResult}
				<div
					class="mt-3 rounded-xl border p-4 {finishResult.isCorrect
						? 'border-teal/35 bg-teal-soft/25'
						: 'border-amber/35 bg-amber-soft/20'}"
					aria-live="polite"
				>
					<p class="text-sm text-ink">
						{finishResult.isCorrect
							? 'That is the last move. The next stage is complete with guidance.'
							: 'Not yet. Read the explanation, then try the last move again.'}
					</p>
					<div class="mt-2 text-sm leading-relaxed text-ink-soft">
						<MathMd source={finishResult.explanation_md} />
					</div>
					{#if finishResult.isCorrect}
						<div class="mt-3">
							<button
								type="button"
								onclick={carryBack}
								class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
							>
								Carry this back to the Masterstroke
							</button>
						</div>
					{:else}
						<button
							type="button"
							onclick={() => {
								finishResult = null;
								finishPick = {};
							}}
							class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep px-4 py-2 text-sm text-ink-soft transition hover:bg-paper"
						>
							Try the last move again
						</button>
					{/if}
				</div>
			{/if}

			{#if !completed && solvedCount > 0}
				<button
					type="button"
					onclick={tryAnotherAngle}
					disabled={loadingAngle}
					class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep px-4 py-2 text-sm text-ink-soft transition hover:bg-paper disabled:opacity-60"
				>
					{loadingAngle ? 'Looking for another set…' : 'This next stage is not settling — try another'}
				</button>
			{/if}
		{/if}
	</section>
{:else}
	<p class="mt-5 rounded-xl border border-sand bg-card/70 p-4 text-sm text-ink-soft">
		That practice path is still being written.
	</p>
{/if}
