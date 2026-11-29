<script lang="ts">
	import { goto } from '$app/navigation';
	import { untrack } from 'svelte';
	import Icon from './Icon.svelte';
	import MathMd from './MathMd.svelte';
	import PaperReadinessCard from './PaperReadinessCard.svelte';
	import PaperReadinessRail from './PaperReadinessRail.svelte';
	import PlanSessionTabs from './PlanSessionTabs.svelte';
	import type { ExamCycle } from '#lib/exam-cycle';
	import {
		buildPaperReadiness,
		clampPassTarget,
		DEFAULT_PASS_TARGET_M_SCORE
	} from '#lib/paper-readiness';
	import {
		PAPER_PLAN_PACES,
		MAX_PLAN_DAYS,
		MAX_PLAN_STRONG_TOPICS,
		paperPlanPaceCount,
		planCheckLabel,
		paperPlanSubjectLabel,
		type PaperPlan,
		type PaperPlanCheck,
		type PaperPlanCheckOutcome,
		type PaperPlanCheckQuestion,
		type PaperPlanCheckResult,
		type PaperPlanCheckTopic,
		type PaperPlanPace,
		type PaperPlanSubject
	} from '#lib/paper-plan';

	let {
		paper,
		subjects,
		prefill,
		examTarget
	}: {
		paper: { id: string; shortTitle: string };
		subjects: PaperPlanSubject[];
		prefill: { days: number; pace: PaperPlanPace };
		examTarget: ExamCycle;
	} = $props();

	type LocalResponse = { optionId?: string; value?: string | number | boolean };

	let step = $state(1);
	let days = $state(untrack(() => prefill.days));
	let customDays = $state('');
	let pace = $state<PaperPlanPace>(untrack(() => prefill.pace));
	let selected = $state<string[]>([]);
	let selectionNote = $state('');
	let checkTopics = $state<PaperPlanCheckTopic[]>([]);
	let responses = $state<Record<string, LocalResponse>>({});
	let results = $state<Record<string, PaperPlanCheckResult>>({});
	let skipped = $state<string[]>([]);
	let checkLoading = $state(false);
	let checkError = $state('');
	let preview = $state<PaperPlan | null>(null);
	let previewLoading = $state(false);
	let saving = $state(false);
	let trouble = $state('');
	let targetDraft = $state(String(DEFAULT_PASS_TARGET_M_SCORE));
	let readinessSheet = $state<HTMLDialogElement | null>(null);
	const targetMScore = $derived(clampPassTarget(targetDraft));

	const effectiveDays = $derived(
		customDays.trim()
			? Math.max(1, Math.min(MAX_PLAN_DAYS, Math.trunc(Number(customDays) || prefill.days)))
			: days
	);
	const perSession = $derived(paperPlanPaceCount(pace));
	const selectedSubjects = $derived(
		selected
			.map((topic) => subjects.find((subject) => subject.key === topic))
			.filter((subject): subject is PaperPlanSubject => Boolean(subject))
	);
	const liveChecks = $derived.by((): PaperPlanCheck[] => {
		return selected.flatMap((topic) => {
			const check = topicCheck(topic);
			if (!check) return [];
			const outcome = outcomeFor(check);
			if (!outcome) return [];
			const answered = check.questions.filter((question) => results[question.id]);
			const correct = answered.filter((question) => results[question.id].isCorrect).length;
			return [{ topic, outcome, correct, total: check.questions.length }];
		});
	});
	const readiness = $derived(
		buildPaperReadiness({
			paperId: paper.id,
			questions: subjects.flatMap((subject) => subject.questions),
			checks: liveChecks,
			strongTopics: selected,
			targetMScore
		})
	);

	function updateTarget(value: string) {
		targetDraft = value;
	}

	function settleTarget() {
		targetDraft = String(clampPassTarget(targetDraft));
	}

	function isSelected(topic: string): boolean {
		return selected.includes(topic);
	}

	function toggleTopic(topic: string) {
		selectionNote = '';
		if (isSelected(topic)) {
			selected = selected.filter((entry) => entry !== topic);
			return;
		}
		if (selected.length >= MAX_PLAN_STRONG_TOPICS) {
			selectionNote = `Choose up to ${MAX_PLAN_STRONG_TOPICS}. The rest become the focus.`;
			return;
		}
		selected = [...selected, topic];
	}

	function moveTo(next: number) {
		step = Math.max(1, Math.min(4, next));
		trouble = '';
		readinessSheet?.close();
	}

	async function continueFromTopics() {
		checkLoading = true;
		checkError = '';
		responses = {};
		results = {};
		skipped = [];
		preview = null;
		try {
			if (selected.length === 0) {
				checkTopics = [];
			} else {
				const response = await fetch(
					`/api/papers/${paper.id}/plan/check?topics=${encodeURIComponent(selected.join(','))}`
				);
				const data = (await response.json()) as {
					topics?: PaperPlanCheckTopic[];
					message?: string;
				};
				if (!response.ok) throw new Error(data.message || 'The pulse check could not be prepared.');
				checkTopics = data.topics ?? [];
			}
			moveTo(3);
		} catch (err) {
			checkError = (err as Error).message;
		} finally {
			checkLoading = false;
		}
	}

	function topicCheck(topic: string): PaperPlanCheckTopic | undefined {
		return checkTopics.find((entry) => entry.topic === topic);
	}

	function questionState(question: PaperPlanCheckQuestion): LocalResponse | undefined {
		return responses[question.id];
	}

	function answerBoolean(question: PaperPlanCheckQuestion, value: boolean) {
		responses = { ...responses, [question.id]: { value } };
	}

	function answerChoice(question: PaperPlanCheckQuestion, optionId: string) {
		responses = { ...responses, [question.id]: { optionId } };
	}

	function answerText(question: PaperPlanCheckQuestion, value: string) {
		responses = { ...responses, [question.id]: { value } };
	}

	function hasAnswer(question: PaperPlanCheckQuestion): boolean {
		const state = questionState(question);
		if (!state) return false;
		if (question.input === 'choice') return Boolean(state.optionId);
		return state.value !== undefined && state.value !== '';
	}

	function isSkipped(topic: string): boolean {
		return skipped.includes(topic);
	}

	function skipTopic(topic: string) {
		if (!isSkipped(topic)) skipped = [...skipped, topic];
	}

	function includeTopic(topic: string) {
		skipped = skipped.filter((entry) => entry !== topic);
	}

	function outcomeFor(topic: PaperPlanCheckTopic): PaperPlanCheckOutcome | null {
		if (isSkipped(topic.topic)) return 'self-reported';
		if (topic.complete) return 'already-complete';
		if (topic.questions.length === 0) return 'self-reported';
		const answered = topic.questions.filter((question) => results[question.id]);
		if (answered.length < topic.questions.length) return null;
		const correct = answered.filter((question) => results[question.id].isCorrect).length;
		if (correct >= 2) return 'solid';
		if (correct === 1) return 'almost';
		return 'gentle';
	}

	function buildChecks(): PaperPlanCheck[] {
		return selected.map((topic) => {
			const check = topicCheck(topic);
			if (!check || check.complete || check.questions.length === 0) {
				return { topic, outcome: 'already-complete', correct: 0, total: 0 };
			}
			const answered = check.questions.filter((question) => results[question.id]);
			const correct = answered.filter((question) => results[question.id].isCorrect).length;
			if (isSkipped(topic) || answered.length < check.questions.length) {
				return {
					topic,
					outcome: 'self-reported',
					correct,
					total: check.questions.length
				};
			}
			return {
				topic,
				outcome: correct >= 2 ? 'solid' : correct === 1 ? 'almost' : 'gentle',
				correct,
				total: check.questions.length
			};
		});
	}

	async function checkQuestion(question: PaperPlanCheckQuestion) {
		if (!hasAnswer(question) || results[question.id]) return;
		const state = questionState(question);
		trouble = '';
		try {
			const response = await fetch(`/api/papers/${paper.id}/plan/check`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					problemId: question.problemId,
					level: question.level,
					optionId: state?.optionId,
					value: state?.value
				})
			});
			const data = (await response.json()) as PaperPlanCheckResult & { message?: string };
			if (!response.ok) throw new Error(data.message || 'That check could not be made just now.');
			results = { ...results, [question.id]: data };
		} catch (err) {
			trouble = (err as Error).message;
		}
	}

	async function buildPreview() {
		previewLoading = true;
		trouble = '';
		try {
			const response = await fetch(`/api/papers/${paper.id}/plan/preview`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					days: effectiveDays,
					pace,
					strongTopics: selected,
					checks: buildChecks(),
					targetMScore: clampPassTarget(targetMScore)
				})
			});
			const data = (await response.json()) as { plan?: PaperPlan; message?: string };
			if (!response.ok || !data.plan) throw new Error(data.message || 'The plan could not be drawn.');
			preview = data.plan;
			moveTo(4);
		} catch (err) {
			trouble = (err as Error).message;
		} finally {
			previewLoading = false;
		}
	}

	async function savePlan() {
		if (!preview) return;
		saving = true;
		trouble = '';
		try {
			const response = await fetch(`/api/papers/${paper.id}/plan`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					days: effectiveDays,
					pace,
					strongTopics: selected,
					checks: buildChecks(),
					targetMScore: clampPassTarget(targetMScore)
				})
			});
			const data = (await response.json()) as { message?: string };
			if (!response.ok) throw new Error(data.message || 'The plan could not be saved.');
			await goto(`/papers/${paper.id}/prepare`);
		} catch (err) {
			trouble = (err as Error).message;
		} finally {
			saving = false;
		}
	}

	async function skipAll() {
		skipped = [...new Set([...skipped, ...selected])];
		await buildPreview();
	}
</script>

<div
	class="mx-auto max-w-3xl {step === 2 || step === 3
		? 'pb-28 lg:max-w-5xl lg:pb-0'
		: ''}"
>
	<div class="flex flex-wrap items-center justify-between gap-2">
		<a
			href={`/papers/${paper.id}`}
			class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
		>
			← {paper.shortTitle}
		</a>
		<span class="text-xs text-ink-faint">A steady path, not a deadline</span>
	</div>

	<section class="mt-4">
		<div class="flex flex-wrap items-center gap-2">
			<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Paper plan</p>
			<span class="rounded-full border border-teal/30 bg-teal-soft/25 px-2.5 py-1 text-[0.62rem] font-semibold text-teal">
				Target · {examTarget.label} · {examTarget.monthLabel}
			</span>
		</div>
		<h1 class="mt-2 font-serif text-4xl tracking-tight text-ink">Make a gentle plan.</h1>
		<p class="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
			You’re preparing for {examTarget.label}, expected in {examTarget.monthLabel}. This plan uses
			{paper.shortTitle} as its practice map: choose the days you can give, the subjects that feel
			strong, and a short pulse check. We’ll put the weaker topics first and keep the strong ones
			warm.
		</p>
	</section>

	<ol class="mt-5 grid grid-cols-4 gap-1.5" aria-label="Plan steps">
		{#each ['Days', 'Strong topics', 'Pulse check', 'Your plan'] as label, index (label)}
			<li
				class="rounded-xl border px-2 py-2 text-center text-[0.62rem] font-semibold leading-tight transition {step ===
				index + 1
					? 'border-teal bg-teal text-paper'
					: step > index + 1
						? 'border-teal/35 bg-teal-soft/25 text-teal'
						: 'border-sand bg-paper/60 text-ink-faint'}"
			>
				<span class="block text-[0.58rem] uppercase tracking-[0.1em] opacity-70">{index + 1}</span>
				{label}
			</li>
		{/each}
	</ol>

	{#if step === 1}
		<section class="mt-4 rounded-3xl border border-sand bg-card/80 p-4 shadow-sm sm:p-5">
			<h2 class="font-serif text-2xl text-ink">How much time can you give?</h2>
			<p class="mt-1 text-sm leading-relaxed text-ink-soft">
				The days are sessions, not calendar deadlines. Miss one and the next is still there.
			</p>

			<fieldset class="mt-4">
				<legend class="text-[0.62rem] uppercase tracking-[0.16em] text-ink-faint">
					How many study days?
				</legend>
				<div class="mt-2 flex flex-wrap gap-1.5">
					{#each [3, 7, 14, 30] as option (option)}
						<button
							type="button"
							onclick={() => {
								days = option;
								customDays = '';
							}}
							aria-pressed={!customDays.trim() && days === option}
							class="min-h-11 rounded-full border px-4 py-1.5 text-sm font-semibold tabular-nums transition {!customDays.trim() &&
							days === option
								? 'border-teal bg-teal text-paper'
								: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
						>
							{option}
						</button>
					{/each}
					<label class="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sand bg-paper/70 px-3 text-sm font-semibold text-ink-soft">
						<span class="text-ink-faint">Custom</span>
						<input
							type="number"
							min="1"
							max={MAX_PLAN_DAYS}
							inputmode="numeric"
							placeholder="14"
							bind:value={customDays}
							class="w-14 bg-transparent text-ink outline-none placeholder:text-ink-faint/60"
						/>
					</label>
				</div>
			</fieldset>

			<fieldset class="mt-4">
				<legend class="text-[0.62rem] uppercase tracking-[0.16em] text-ink-faint">
					How much on a study day?
				</legend>
				<div class="mt-2 grid gap-2 sm:grid-cols-3">
					{#each PAPER_PLAN_PACES as option (option.key)}
						<button
							type="button"
							onclick={() => (pace = option.key)}
							aria-pressed={pace === option.key}
							class="rounded-2xl border p-3 text-left transition {pace === option.key
								? 'border-teal bg-teal-soft/25 text-ink'
								: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
						>
							<span class="block font-serif text-lg text-ink">{option.label}</span>
							<span class="mt-0.5 block text-xs leading-relaxed text-ink-faint">{option.note}</span>
						</button>
					{/each}
				</div>
			</fieldset>

			<p class="mt-4 rounded-xl border border-sand bg-paper/60 p-3 text-xs leading-relaxed text-ink-soft">
				You chose <strong class="text-ink">{effectiveDays} days</strong> at a
				<strong class="text-ink">{paperPlanPaceCount(pace)}-question</strong> pace. The last day, when
				there is room, becomes the full three-hour test.
			</p>

			<button
				type="button"
				onclick={() => moveTo(2)}
				class="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
			>
				Choose strong topics
				<Icon name="arrow-right" size={16} />
			</button>
		</section>
	{:else if step === 2}
		<section class="mt-4 rounded-3xl border border-sand bg-card/80 p-4 shadow-sm sm:p-5">
			<div class="flex flex-wrap items-start justify-between gap-2">
				<div>
					<h2 class="font-serif text-2xl text-ink">Which subjects feel strong?</h2>
					<p class="mt-1 text-sm leading-relaxed text-ink-soft">
						Choose up to {MAX_PLAN_STRONG_TOPICS}. The rest become the focus of the plan.
					</p>
				</div>
				<span class="rounded-full bg-sand/70 px-3 py-1 text-xs tabular-nums text-ink-soft">
					{selected.length}/{MAX_PLAN_STRONG_TOPICS}
				</span>
			</div>

			<div class="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
				<div class="min-w-0">
					<div class="flex flex-wrap gap-1.5" role="group" aria-label="Strong topics">
						{#each subjects as subject (subject.key)}
							<button
								type="button"
								onclick={() => toggleTopic(subject.key)}
								aria-pressed={isSelected(subject.key)}
								disabled={subject.open === 0}
								class="inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition {isSelected(
									subject.key
								)
									? 'border-teal bg-teal-soft/30 text-ink'
									: subject.open === 0
										? 'border-sand bg-paper/40 text-ink-faint opacity-75'
										: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45'}"
							>
								<span class="font-semibold text-ink">{subject.label}</span>
								<span class="text-[0.65rem] text-ink-faint">
									{subject.open === 0 ? 'Complete' : `${subject.open} open`}
								</span>
							</button>
						{/each}
					</div>

					{#if selectionNote}
						<p class="mt-3 text-xs text-amber-ink" role="status">{selectionNote}</p>
					{/if}
					{#if checkError}
						<p class="mt-3 rounded-xl border border-amber/35 bg-amber-soft/25 p-3 text-xs text-amber-ink" role="status">
							{checkError}
						</p>
					{/if}

					<div class="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
						<button
							type="button"
							onclick={() => moveTo(1)}
							class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:text-ink"
						>
							Back
						</button>
						<button
							type="button"
							onclick={continueFromTopics}
							disabled={checkLoading}
							class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60"
						>
							{checkLoading ? 'Preparing…' : selected.length > 0 ? 'Start the pulse check' : 'Skip to the plan'}
							<Icon name="arrow-right" size={16} />
						</button>
					</div>
				</div>

				<aside class="hidden lg:sticky lg:top-6 lg:block">
					<PaperReadinessRail
						readiness={readiness}
						paperId={paper.id}
						targetValue={targetDraft}
						onTargetInput={updateTarget}
						onTargetBlur={settleTarget}
					/>
				</aside>
			</div>
		</section>
	{:else if step === 3}
		<section class="mt-4 rounded-3xl border border-sand bg-card/80 p-4 shadow-sm sm:p-5">
			<div class="flex flex-wrap items-start justify-between gap-2">
				<div>
					<h2 class="font-serif text-2xl text-ink">A quick pulse check.</h2>
					<p class="mt-1 text-sm leading-relaxed text-ink-soft">
						Two warm questions for each strong subject. No timer, no score, and nothing is written
						to your ladder.
					</p>
				</div>
				<button
					type="button"
					onclick={skipAll}
					class="inline-flex min-h-11 items-center text-xs font-semibold text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
				>
					Skip the pulse check
				</button>
			</div>

			<div class="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
				<div class="min-w-0">
					{#if selected.length === 0}
				<div class="mt-4 rounded-2xl border border-teal/25 bg-teal-soft/20 p-4 text-sm leading-relaxed text-ink-soft">
					No strong topics chosen. That is fine: every subject becomes a focus, and the plan starts
					with the earliest open questions.
				</div>
			{:else}
				<div class="mt-4 grid gap-3">
					{#each selectedSubjects as subject (subject.key)}
						{@const topic = topicCheck(subject.key)}
						<div class="rounded-2xl border border-sand bg-paper/55 p-3 sm:p-4">
							<div class="flex flex-wrap items-start justify-between gap-2">
								<div>
									<p class="font-serif text-lg text-ink">{subject.label}</p>
									{#if topic && !topic.complete && topic.questionNumber !== null}
										<p class="mt-0.5 text-xs text-ink-faint">
											A warm look at Q{topic.questionNumber} · {topic.title}
										</p>
									{:else if topic?.complete}
										<p class="mt-0.5 text-xs text-teal">Every question here is already solved.</p>
									{/if}
								</div>
								{#if topic}
									{@const outcome = outcomeFor(topic)}
									{#if outcome}
										<span
											class="rounded-full border px-2.5 py-1 text-[0.6rem] font-semibold {outcome ===
											'solid'
												? 'border-teal/35 bg-teal-soft/30 text-teal'
												: outcome === 'already-complete'
													? 'border-sand-deep bg-paper text-ink-faint'
													: 'border-amber/40 bg-amber-soft/25 text-amber-ink'}"
										>
											{planCheckLabel(outcome)}
										</span>
									{/if}
								{/if}
							</div>

							{#if !topic}
								<p class="mt-3 text-sm text-ink-faint">No check could be prepared for this subject.</p>
							{:else if topic.complete}
								<p class="mt-3 text-sm text-ink-soft">This subject can stay warm without a check.</p>
							{:else if isSkipped(topic.topic)}
								<div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-card/70 p-3">
									<p class="text-xs text-ink-soft">
										Skipped. We’ll treat this as self-reported strong and keep it light.
									</p>
									<button
										type="button"
										onclick={() => includeTopic(topic.topic)}
										class="min-h-11 text-xs font-semibold text-teal underline decoration-teal/35 underline-offset-4"
									>
										Include the check
									</button>
								</div>
							{:else}
								<div class="mt-3 grid gap-3">
									{#each topic.questions as question, index (question.id)}
										<div class="rounded-xl border border-sand bg-card/70 p-3">
											<div class="flex flex-wrap items-baseline justify-between gap-2">
												<p class="text-[0.6rem] uppercase tracking-[0.14em] text-ink-faint">
													{question.label} · {index + 1}/{topic.questions.length}
												</p>
												{#if results[question.id]}
													<span class="text-[0.6rem] font-semibold {results[question.id].isCorrect ? 'text-teal' : 'text-amber-ink'}">
														{results[question.id].isCorrect ? 'Looks right' : 'A gentle miss'}
													</span>
												{/if}
											</div>
											<div class="question-prompt mt-2 text-sm leading-relaxed text-ink">
												<MathMd source={question.prompt_md} />
											</div>

											{#if question.input === 'boolean'}
												<div class="mt-3 flex flex-wrap gap-2">
													<button
														type="button"
														onclick={() => answerBoolean(question, true)}
														disabled={Boolean(results[question.id])}
														aria-pressed={questionState(question)?.value === true}
														class="min-h-11 min-w-20 rounded-full border px-4 py-1.5 text-sm font-semibold transition {questionState(
															question
														)?.value === true
															? 'border-teal bg-teal text-paper'
															: 'border-sand bg-paper text-ink-soft hover:border-teal/45'}"
													>
														True
													</button>
													<button
														type="button"
														onclick={() => answerBoolean(question, false)}
														disabled={Boolean(results[question.id])}
														aria-pressed={questionState(question)?.value === false}
														class="min-h-11 min-w-20 rounded-full border px-4 py-1.5 text-sm font-semibold transition {questionState(
															question
														)?.value === false
															? 'border-amber bg-amber text-paper'
															: 'border-sand bg-paper text-ink-soft hover:border-amber/45'}"
													>
														False
													</button>
												</div>
											{:else if question.input === 'choice'}
												<div class="mt-3 grid gap-2">
													{#each question.options ?? [] as option (option.id)}
														<button
															type="button"
															onclick={() => answerChoice(question, option.id)}
															disabled={Boolean(results[question.id])}
															aria-pressed={questionState(question)?.optionId === option.id}
															class="flex min-h-11 items-start gap-2 rounded-xl border px-3 py-2 text-left text-sm transition {questionState(
																question
															)?.optionId === option.id
																? 'border-teal bg-teal-soft/30 text-ink'
																: 'border-sand bg-paper/60 text-ink-soft hover:border-teal/45'}"
														>
															<span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-sand-deep bg-paper text-xs font-bold text-ink-soft">
																{option.id}
															</span>
															<span class="min-w-0"><MathMd source={option.text_md} inline /></span>
														</button>
													{/each}
												</div>
											{:else}
												<label class="mt-3 block">
													<span class="text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">Your answer</span>
													<input
														type="text"
														inputmode={question.input === 'numeric' ? 'decimal' : undefined}
														value={typeof questionState(question)?.value === 'string'
															? String(questionState(question)?.value)
															: ''}
														oninput={(event) => answerText(question, event.currentTarget.value)}
														disabled={Boolean(results[question.id])}
														placeholder="A short answer"
														class="mt-1.5 block min-h-11 w-full rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal"
													/>
												</label>
											{/if}

											{#if results[question.id]}
												<div class="mt-3 rounded-xl border border-sand bg-paper/70 p-3 text-xs leading-relaxed text-ink-soft">
													<MathMd source={results[question.id].feedback.validation} />
													{#if results[question.id].feedback.refinement}
														<p class="mt-1"><MathMd source={results[question.id].feedback.refinement ?? ''} /></p>
													{/if}
													<p class="mt-1 text-ink-faint">
														<MathMd source={results[question.id].feedback.guiding_question} />
													</p>
													{#if results[question.id].supportMd}
														<p class="mt-1 text-ink-faint">
															<MathMd source={results[question.id].supportMd} />
														</p>
													{/if}
												</div>
											{:else}
												<button
													type="button"
													onclick={() => checkQuestion(question)}
													disabled={!hasAnswer(question)}
													class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-4 py-2 text-xs font-semibold text-paper transition hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-45"
												>
													Check this warm-up
												</button>
											{/if}
										</div>
									{/each}
								</div>
								<button
									type="button"
									onclick={() => skipTopic(topic.topic)}
									class="mt-2 inline-flex min-h-11 items-center text-xs text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
								>
									Skip this subject
								</button>
							{/if}
						</div>
					{/each}
				</div>
			{/if}

			{#if trouble}
				<p class="mt-3 rounded-xl border border-amber/35 bg-amber-soft/25 p-3 text-xs text-amber-ink" role="status">
					{trouble}
				</p>
			{/if}

			<div class="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
				<button
					type="button"
					onclick={() => moveTo(2)}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:text-ink"
				>
					Back to topics
				</button>
				<button
					type="button"
					onclick={buildPreview}
					disabled={previewLoading}
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60"
				>
					{previewLoading ? 'Drawing your plan…' : 'See my plan'}
					<Icon name="arrow-right" size={16} />
				</button>
			</div>
				</div>

				<aside class="hidden lg:sticky lg:top-6 lg:block">
					<PaperReadinessRail
						readiness={readiness}
						paperId={paper.id}
						targetValue={targetDraft}
						onTargetInput={updateTarget}
						onTargetBlur={settleTarget}
					/>
				</aside>
			</div>
		</section>
	{:else}
		<section class="mt-4 rounded-3xl border border-sand bg-card/80 p-4 shadow-sm sm:p-5">
			<div class="flex flex-wrap items-start justify-between gap-2">
				<div>
					<h2 class="font-serif text-2xl text-ink">Your plan is ready.</h2>
					<p class="mt-1 text-sm leading-relaxed text-ink-soft">
						{effectiveDays} days · {perSession} question{perSession === 1 ? '' : 's'} on a study day ·
						{selected.length} strong topic{selected.length === 1 ? '' : 's'}.
					</p>
				</div>
				<span class="rounded-full border border-teal/30 bg-teal-soft/25 px-3 py-1 text-xs font-semibold text-teal">
					Preview
				</span>
			</div>

			{#if preview?.readiness}
				<div class="mt-4">
					<PaperReadinessCard readiness={preview.readiness} paperId={paper.id} />
				</div>
			{/if}

			{#if preview}
				<PlanSessionTabs
					id="preview-sessions"
					sessions={preview.sessions}
					label="Plan preview sessions"
				>
					{#snippet children(session)}
						<div class="rounded-2xl border border-sand bg-paper/55 p-3 sm:p-4">
							<div class="flex flex-wrap items-baseline justify-between gap-2">
								<p class="text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint">
									Session {session.index}
								</p>
								<span class="text-[0.6rem] uppercase tracking-[0.1em] text-ink-faint">
									{session.kind === 'test' ? 'Full test' : session.kind === 'light' ? 'Light' : `${session.questions.length} question${session.questions.length === 1 ? '' : 's'}`}
								</span>
							</div>
							<p class="mt-1 font-serif text-lg text-ink">{session.title}</p>
							{#if session.questions.length > 0}
								<ul class="mt-2 grid gap-1.5">
									{#each session.questions as question (question.problemId)}
										<li class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-card/75 px-3 py-2 text-xs text-ink-soft">
											<span>
												<strong class="text-ink">Q{question.number}</strong> · {question.title}
											</span>
											<span class="text-[0.6rem] uppercase tracking-[0.1em] text-ink-faint">
												{question.reason === 'gentle-start'
													? 'Spark'
													: question.reason === 'keep-warm'
														? 'Keep warm'
														: 'Open'}
											</span>
										</li>
									{/each}
								</ul>
							{:else}
								<p class="mt-2 text-xs leading-relaxed text-ink-faint">{session.note}</p>
							{/if}
							{#if session.questions.length > 0}
								<p class="mt-2 text-[0.68rem] leading-relaxed text-ink-faint">{session.note}</p>
							{/if}
						</div>
					{/snippet}
				</PlanSessionTabs>

				{#if preview.leftOpen > 0}
					<p class="mt-3 rounded-xl border border-sand bg-paper/60 p-3 text-xs leading-relaxed text-ink-soft">
						<strong class="text-ink">{preview.leftOpen}</strong> open question{preview.leftOpen === 1 ? '' : 's'} did
						not fit in this plan. A longer plan or a deeper pace can include more.
					</p>
				{/if}
			{/if}

			{#if trouble}
				<p class="mt-3 rounded-xl border border-amber/35 bg-amber-soft/25 p-3 text-xs text-amber-ink" role="status">
					{trouble}
				</p>
			{/if}

			<div class="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
				<button
					type="button"
					onclick={() => moveTo(3)}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-4 py-2 text-sm text-ink-soft transition hover:border-teal/45 hover:text-ink"
				>
					Back to the pulse check
				</button>
				<button
					type="button"
					onclick={savePlan}
					disabled={saving || !preview}
					class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60"
				>
					<Icon name="check" size={16} />
					{saving ? 'Saving…' : 'Keep this plan'}
				</button>
			</div>
		</section>
	{/if}

	{#if step === 2 || step === 3}
		<div
			class="fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-card/95 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_30px_-20px_rgba(17,24,39,0.45)] backdrop-blur lg:hidden"
		>
			<button
				type="button"
				onclick={() => readinessSheet?.showModal()}
				aria-haspopup="dialog"
				aria-controls="readiness-sheet"
				class="flex min-h-11 w-full items-center justify-between gap-2 rounded-full border border-sand bg-paper/80 px-3 py-1.5 text-left text-xs transition hover:border-teal/45"
			>
				<span class="flex min-w-0 items-center gap-2">
					<span
						class="shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-semibold {readiness.onTrack
							? 'border-teal/35 bg-teal-soft/30 text-teal'
							: 'border-amber/40 bg-amber-soft/30 text-amber-ink'}"
					>
						{readiness.onTrack ? 'On track' : `Short by ${readiness.gap}`}
					</span>
					<span class="truncate text-ink-soft">
						{readiness.projectedMScore} / {readiness.targetMScore} target M-Score
					</span>
				</span>
				<span class="shrink-0 whitespace-nowrap font-semibold text-teal">Details ›</span>
			</button>
		</div>
	{/if}

	<dialog
		id="readiness-sheet"
		bind:this={readinessSheet}
		class="m-auto w-[min(92vw,32rem)] max-w-none overflow-hidden rounded-[1.75rem] border border-sand bg-card p-0 text-ink shadow-[0_30px_90px_-24px_rgba(17,24,39,0.6)]"
		aria-label="Pass-score readiness"
		onclick={(event) => {
			if (event.target === readinessSheet) readinessSheet?.close();
		}}
	>
		<div class="max-h-[calc(100dvh-1.5rem)] overflow-y-auto">
			<div class="h-1.5 bg-linear-to-r from-teal via-amber to-sand-deep"></div>
			<div class="flex justify-end px-3 pt-2">
				<button
					type="button"
					onclick={() => readinessSheet?.close()}
					aria-label="Close readiness details"
					class="grid min-h-11 min-w-11 place-items-center rounded-full text-ink-faint transition hover:bg-paper-deep hover:text-ink"
				>
					<svg
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linecap="round"
						aria-hidden="true"
					>
						<path d="m6 6 12 12M18 6 6 18" />
					</svg>
				</button>
			</div>
			<div class="px-3 pb-4">
				<PaperReadinessRail
					readiness={readiness}
					paperId={paper.id}
					targetValue={targetDraft}
					onTargetInput={updateTarget}
					onTargetBlur={settleTarget}
					variant="sheet"
				/>
			</div>
		</div>
	</dialog>
</div>
