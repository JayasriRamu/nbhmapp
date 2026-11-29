<script lang="ts">
	import { untrack } from 'svelte';
	import { answerMatches, relatedQuestionKind } from '#lib/practice';
	import type { PracticeResponse, RelatedQuestion, VerifiedPractice } from '#lib/types';
	import Icon from './Icon.svelte';
	import MathMd from './MathMd.svelte';
	import VisualAnchor from './VisualAnchor.svelte';

	let { practice }: { practice: VerifiedPractice } = $props();

	const bankById = untrack(
		() => new Map(practice.questions.map((question) => [question.id, question]))
	);
	let activeAngleId = $state<string | null>(untrack(() => practice.angles[0]?.id ?? null));
	let activeQuestionIndex = $state(0);
	let picks = $state<Record<string, PracticeResponse>>({});
	let checked = $state<Record<string, boolean>>({});
	let finishPicks = $state<Record<string, PracticeResponse>>({});
	let finishChecked = $state<Record<string, boolean>>({});

	const activeAngle = $derived(
		practice.angles.find((angle) => angle.id === activeAngleId) ?? practice.angles[0]
	);
	const activeAngleIndex = $derived(
		practice.angles.findIndex((angle) => angle.id === activeAngle?.id)
	);
	const questions = $derived(
		activeAngle
			? activeAngle.question_ids
					.map((questionId) => bankById.get(questionId))
					.filter((question): question is RelatedQuestion => Boolean(question))
			: practice.questions.slice(0, 3)
	);
	const questionCount = $derived(questions.length);
	const activeQuestion = $derived(questions[activeQuestionIndex] ?? questions[0]);
	const solvedCount = $derived(
		questions.filter((question) => checked[question.id] && answerMatches(question.answer, picks[question.id] ?? {})).length
	);
	const activeFinishPick = $derived(activeAngle ? finishPicks[activeAngle.id] : undefined);
	const activeFinishChecked = $derived(activeAngle ? Boolean(finishChecked[activeAngle.id]) : false);
	const activeFinishCorrect = $derived(
		activeAngle ? answerMatches(activeAngle.finish.answer, activeFinishPick ?? {}) : false
	);

	function selectAngle(angleId: string) {
		activeAngleId = angleId;
		activeQuestionIndex = 0;
	}

	function previousQuestion() {
		activeQuestionIndex = Math.max(0, activeQuestionIndex - 1);
	}

	function nextQuestion() {
		activeQuestionIndex = Math.min(questionCount - 1, activeQuestionIndex + 1);
	}

	function choose(questionId: string, response: PracticeResponse) {
		if (!checked[questionId]) picks = { ...picks, [questionId]: response };
	}

	function hasPick(questionId: string): boolean {
		const response = picks[questionId];
		if (!response) return false;
		if (response.optionId) return true;
		return Array.isArray(response.value)
			? response.value.length > 0
			: response.value !== undefined && String(response.value).trim() !== '';
	}

	function check(questionId: string) {
		if (!hasPick(questionId) || checked[questionId]) return;
		checked = { ...checked, [questionId]: true };
	}

	function retry(questionId: string) {
		const nextPicks = { ...picks };
		const nextChecked = { ...checked };
		delete nextPicks[questionId];
		delete nextChecked[questionId];
		picks = nextPicks;
		checked = nextChecked;
	}

	function isCorrect(question: RelatedQuestion) {
		return answerMatches(question.answer, picks[question.id] ?? {});
	}

	function chooseFinish(response: PracticeResponse) {
		if (!activeAngle || activeFinishChecked) return;
		finishPicks = { ...finishPicks, [activeAngle.id]: response };
	}

	function hasFinishPick(): boolean {
		const response = activeFinishPick;
		if (!response) return false;
		if (response.optionId) return true;
		return response.value !== undefined && String(response.value).trim() !== '';
	}

	function checkFinish() {
		if (!activeAngle || !hasFinishPick() || activeFinishChecked) return;
		finishChecked = { ...finishChecked, [activeAngle.id]: true };
	}

	function retryFinish() {
		if (!activeAngle) return;
		const nextPicks = { ...finishPicks };
		const nextChecked = { ...finishChecked };
		delete nextPicks[activeAngle.id];
		delete nextChecked[activeAngle.id];
		finishPicks = nextPicks;
		finishChecked = nextChecked;
	}
</script>

<section class="mt-8" aria-labelledby="verified-practice-headline">
	{#if practice.verification}
		<article
			class="overflow-hidden rounded-3xl border border-teal/30 bg-linear-to-br from-teal-soft/35 via-paper to-paper-deep/60 shadow-sm"
		>
			<div class="border-b border-teal/20 px-4 py-4 sm:px-6 sm:py-5">
				<div class="flex flex-wrap items-center gap-2">
					<span
						class="inline-flex items-center justify-center rounded-full bg-teal px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-paper"
					>
						Proof note
					</span>
					<span
						class="inline-flex items-center justify-center rounded-full border border-teal/30 bg-paper/70 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-teal"
					>
						{practice.verification.status === 'partial' ? 'Partially checked' : 'Checked'}
					</span>
					<span class="text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">
						{practice.verification.system}
					</span>
				</div>
				<h2 id="verified-practice-headline" class="mt-3 font-serif text-2xl leading-tight text-ink sm:text-3xl">
					What Lean checked — and what it did not
				</h2>
				<p class="mt-2 text-sm leading-relaxed text-ink-soft">
					The finite-group count is formalised. The topology is cited, not claimed as formal.
				</p>
			</div>

			<div class="px-4 py-4 sm:px-6 sm:py-5">
				<div class="grid gap-3 sm:grid-cols-2">
					<div class="rounded-xl border border-sand bg-paper/75 p-3">
						<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">Toolchain</p>
						<p class="mt-1 break-words font-mono text-xs text-ink">{practice.verification.toolchain}</p>
					</div>
					<div class="rounded-xl border border-sand bg-paper/75 p-3">
						<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">Mathlib</p>
						<p class="mt-1 break-words font-mono text-xs text-ink">{practice.verification.mathlib}</p>
					</div>
				</div>

				<div class="mt-4 rounded-xl border border-teal/25 bg-paper/80 p-3 text-sm leading-relaxed text-ink">
					<MathMd source={practice.verification.statement_md} />
				</div>

				<div class="mt-3 rounded-xl border border-sand bg-paper/70 p-3 text-sm leading-relaxed text-ink-soft">
					<MathMd source={practice.verification.scope_md} />
				</div>

				<details class="mt-4 rounded-xl border border-sand bg-paper/70 p-3">
					<summary class="cursor-pointer text-sm text-ink">
						Recorded axioms ({practice.verification.axioms.length})
					</summary>
					<ul class="mt-3 flex flex-wrap gap-2" aria-label="Lean axioms used">
						{#each practice.verification.axioms as axiom (axiom)}
							<li class="rounded-full border border-sand-deep bg-paper px-2.5 py-1 font-mono text-[0.68rem] text-ink-soft">
								{axiom}
							</li>
						{/each}
					</ul>
					<p class="mt-3 text-xs leading-relaxed text-ink-faint">
						This is the exact <code>#print axioms</code> output for the theorem. No
						<code>sorryAx</code> appears. The standard axioms are Lean's kernel axioms, not
						problem-specific assumptions.
					</p>
				</details>

				<div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-faint">
					<span class="max-w-full break-all font-mono text-[0.62rem]">{practice.verification.theorem}</span>
					<span>·</span>
					<span>checked {practice.verification.checked_at}</span>
				</div>
				<p class="mt-1 break-words font-mono text-[0.68rem] leading-relaxed text-ink-faint">
					{practice.verification.theorem_file}
				</p>
			</div>
		</article>
	{:else}
		<article
			class="overflow-hidden rounded-3xl border border-teal/30 bg-linear-to-br from-teal-soft/35 via-paper to-paper-deep/60 shadow-sm"
		>
			<div class="border-b border-teal/20 px-4 py-4 sm:px-6 sm:py-5">
				<span
					class="inline-flex items-center justify-center rounded-full bg-teal px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-paper"
				>
					Concept practice
				</span>
				<h2 id="verified-practice-headline" class="mt-3 font-serif text-2xl leading-tight text-ink sm:text-3xl">
					Practice the angles again
				</h2>
				<p class="mt-2 text-sm leading-relaxed text-ink-soft">
					These follow the central idea. Some are archive questions; some are practice-bank drills.
				</p>
			</div>
		</article>
	{/if}

	<div class="mt-6 flex flex-wrap items-baseline justify-between gap-2">
		<h2 class="font-serif text-2xl text-ink">The angle path</h2>
		<p class="text-xs text-ink-faint">
			{practice.angles.length} angle{practice.angles.length === 1 ? '' : 's'} · three problems each
		</p>
	</div>
	<p class="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">
		These are related exercises from the same ideas. Choose an angle, work its three problems,
		and take the last move when an idea needs one more nudge.
	</p>

	{#if practice.angles.length > 0}
		<div class="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Practice angles">
			{#each practice.angles as angle, index (angle.id)}
				{@const selected = activeAngle?.id === angle.id}
				<button
					type="button"
					role="tab"
					aria-selected={selected}
					onclick={() => selectAngle(angle.id)}
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-3 py-2 text-sm transition {selected
						? 'border-teal bg-teal text-paper shadow-sm shadow-teal/25'
						: 'border-sand bg-card/75 text-ink-soft hover:border-teal/40 hover:bg-teal-soft/20'}"
				>
					<span class="font-serif text-xs" aria-hidden="true">{index + 1}</span>
					<span class="min-w-0"><MathMd source={angle.label_md} inline /></span>
				</button>
			{/each}
		</div>
	{/if}

	{#if activeAngle}
		<div class="mt-4 rounded-2xl border border-sand bg-card/55 p-3 sm:p-4">
			<div class="flex flex-wrap items-baseline justify-between gap-2">
				<div>
					<p class="text-[0.62rem] uppercase tracking-[0.16em] text-amber-ink">
						Angle {activeAngleIndex + 1} of {practice.angles.length}
					</p>
					<h3 class="mt-1 font-serif text-xl text-ink">
						<MathMd source={activeAngle.label_md} inline />
					</h3>
				</div>
				<span class="rounded-full border border-sand-deep bg-paper px-2.5 py-1 text-xs text-ink-soft">
					{solvedCount} / {questionCount} problems cleared
				</span>
			</div>
			<div class="mt-2 text-sm leading-relaxed text-ink-soft">
				<MathMd source={activeAngle.why_md} />
			</div>
			<div class="mt-1 text-xs leading-relaxed text-ink-faint">
				<MathMd source={activeAngle.source_md} />
			</div>

			<div class="mt-3 flex items-center justify-between gap-3">
				<button
					type="button"
					onclick={previousQuestion}
					disabled={activeQuestionIndex === 0}
					aria-label="Previous practice problem"
					class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand-deep bg-paper text-xl leading-none text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-35"
				>
					<span aria-hidden="true">&lt;</span>
				</button>

				<div class="min-w-0 text-center">
					<p class="text-[0.68rem] uppercase tracking-[0.16em] text-ink-faint" aria-live="polite">
						Problem {activeQuestionIndex + 1} of {questionCount}
					</p>
					<div class="mt-2 flex items-center justify-center gap-1.5" aria-hidden="true">
						{#each questions as item, index (item.id)}
							<span
								class="h-1.5 rounded-full transition-all {index === activeQuestionIndex
									? 'w-5 bg-teal'
									: checked[item.id] && answerMatches(item.answer, picks[item.id] ?? {})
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
					aria-label="Next practice problem"
					class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sand-deep bg-paper text-xl leading-none text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-35"
				>
					<span aria-hidden="true">&gt;</span>
				</button>
			</div>

			{#if activeQuestion}
				{@const question = activeQuestion}
				{@const picked = picks[question.id]}
				{@const isChecked = checked[question.id]}
				{@const correct = isCorrect(question)}
				{@const kind = relatedQuestionKind(question)}
				{@const selectedValues = Array.isArray(picked?.value)
					? picked.value.filter((value): value is string => typeof value === 'string')
					: []}
				{@const input = question.answer.type === 'number' ? 'numeric' : 'text'}

				{#key question.id}
					<article class="scene-in mt-3 rounded-2xl border border-sand bg-card/80 p-4 shadow-sm sm:p-5">
						<div class="flex flex-wrap items-center gap-2">
							<span class="text-[0.62rem] uppercase tracking-[0.16em] text-amber-ink">
								Problem {activeQuestionIndex + 1}
							</span>
							<span class="rounded-full border border-sand-deep px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-ink-faint">
								Concept follow-up
							</span>
							{#if question.lean_theorem}
								<span class="rounded-full border border-teal/30 bg-teal-soft/25 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] text-teal">
									Lean-checked core
								</span>
							{/if}
						</div>

						<p class="mt-2 text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint">
							Concept: <span class="normal-case tracking-normal text-ink-soft">{question.concept_md}</span>
						</p>

						<div class="mt-3 text-base leading-relaxed text-ink">
							<MathMd source={question.prompt_md} />
						</div>

						<VisualAnchor visualId={question.visual_id} compact />

						{#if kind === 'mcq'}
							<div class="mt-3 grid gap-2">
								{#each question.options ?? [] as option}
									<button
										type="button"
										disabled={isChecked}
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
										<span class="min-w-0"><MathMd source={option.text_md} inline /></span>
									</button>
								{/each}
							</div>
						{:else if kind === 'true_false'}
							<div class="mt-3 flex flex-wrap gap-2">
								<button
									type="button"
									disabled={isChecked}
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
									disabled={isChecked}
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
									<label class="flex cursor-pointer items-start gap-3 rounded-xl border border-sand bg-paper/70 p-3 text-left text-sm text-ink-soft transition hover:border-teal/40">
										<input
											type="checkbox"
											checked={selectedValues.includes(option.id)}
											disabled={isChecked}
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
									disabled={isChecked}
									inputmode={input === 'numeric' ? 'decimal' : 'text'}
									oninput={(event) => choose(question.id, { value: event.currentTarget.value })}
									class="mt-2 block min-h-11 w-full max-w-sm rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal disabled:opacity-70"
									placeholder={input === 'numeric' ? 'a number' : 'your answer'}
								/>
							</label>
						{/if}

						{#if hasPick(question.id) && !isChecked}
							<button
								type="button"
								onclick={() => check(question.id)}
								class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
							>
								Check this problem
							</button>
						{/if}

						{#if isChecked}
							<div
								class="mt-3 rounded-xl border p-3 {correct
									? 'border-teal/35 bg-teal-soft/25'
									: 'border-amber/35 bg-amber-soft/20'}"
								aria-live="polite"
							>
								<p class="text-sm text-ink">
									{correct
										? 'Yes — that is the right answer.'
										: 'Not quite yet. Read the explanation, then try this problem again or open another angle.'}
								</p>
								<div class="mt-2 text-sm leading-relaxed text-ink-soft">
									<MathMd source={question.explanation_md} />
								</div>
								<div class="mt-2 text-xs leading-relaxed text-ink-faint">
									<span class="uppercase tracking-[0.12em]">Source</span>
									<div class="mt-1"><MathMd source={question.source_md} /></div>
								</div>
								{#if question.lean_theorem}
									<details class="mt-3 rounded-lg border border-sand bg-paper/70 p-2.5">
										<summary class="cursor-pointer text-xs text-ink-soft">Lean theorem</summary>
										<p class="mt-2 break-words font-mono text-[0.68rem] text-teal">
											{question.lean_theorem}
										</p>
										{#if question.lean_statement_md}
											<div class="mt-1 text-xs text-ink-soft">
												<MathMd source={question.lean_statement_md} />
											</div>
										{/if}
									</details>
								{/if}
								<div class="mt-3 flex flex-wrap items-center gap-3">
									<button
										type="button"
										onclick={() => retry(question.id)}
										class="inline-flex min-h-11 items-center gap-1 text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
									>
										<Icon name="reset" size={14} /> Try this problem again
									</button>
									{#if !correct}
										<button
											type="button"
											onclick={() => {
												const next = practice.angles.find((angle) => angle.id !== activeAngleId);
												if (next) selectAngle(next.id);
											}}
											class="inline-flex min-h-11 items-center justify-center rounded-full border border-teal/30 bg-teal-soft/20 px-5 py-2 text-sm text-ink-soft transition hover:bg-teal-soft/40"
										>
											Try another angle
										</button>
									{/if}
								</div>
							</div>
						{/if}
					</article>
				{/key}
			{/if}

			<section class="mt-4 rounded-xl border border-sand bg-paper/70 p-3">
				<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">The last move</p>
				<div class="mt-2 text-sm leading-relaxed text-ink">
					<MathMd source={activeAngle.finish.prompt_md} />
				</div>

				{#if activeAngle.finish.kind === 'mcq'}
					<div class="mt-3 grid gap-2">
						{#each activeAngle.finish.options ?? [] as option}
							<button
								type="button"
								disabled={activeFinishChecked}
								aria-pressed={activeFinishPick?.optionId === option.id}
								onclick={() => chooseFinish({ optionId: option.id })}
								class="flex items-start gap-3 rounded-xl border p-3 text-left text-sm transition disabled:opacity-80 {activeFinishPick?.optionId ===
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
							value={typeof activeFinishPick?.value === 'string' ? activeFinishPick.value : ''}
							disabled={activeFinishChecked}
							inputmode={activeAngle.finish.answer.type === 'number' ? 'decimal' : 'text'}
							oninput={(event) => chooseFinish({ value: event.currentTarget.value })}
							class="mt-2 block min-h-11 w-full max-w-sm rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal disabled:opacity-70"
							placeholder={activeAngle.finish.answer.type === 'number' ? 'a number' : 'your answer'}
						/>
					</label>
				{/if}

				{#if hasFinishPick() && !activeFinishChecked}
					<button
						type="button"
						onclick={checkFinish}
						class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
					>
						Check the last move
					</button>
				{/if}

				{#if activeFinishChecked}
					<div
						class="mt-3 rounded-xl border p-3 {activeFinishCorrect
							? 'border-teal/35 bg-teal-soft/25'
							: 'border-amber/35 bg-amber-soft/20'}"
						aria-live="polite"
					>
						<p class="text-sm text-ink">
							{activeFinishCorrect
								? 'That is the last move. This angle is complete.'
								: 'Not yet. Read the note, then try the last move again.'}
						</p>
						<div class="mt-2 text-sm leading-relaxed text-ink-soft">
							<MathMd source={activeAngle.finish.explanation_md} />
						</div>
						{#if !activeFinishCorrect}
							<button
								type="button"
								onclick={retryFinish}
								class="mt-3 inline-flex min-h-11 items-center gap-1 text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
							>
								<Icon name="reset" size={14} /> Try the last move again
							</button>
						{/if}
					</div>
				{/if}

				<p class="mt-2 text-xs leading-relaxed text-ink-faint">
					This is the angle's finishing step. It is here so a hard idea can still end in one
					small, solved move.
				</p>
			</section>
		</div>
	{/if}
</section>
