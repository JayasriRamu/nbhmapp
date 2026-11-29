<script lang="ts">
	import { goto } from '$app/navigation';
	import { tick, untrack, onMount } from 'svelte';
	import ActRail from '#lib/components/ActRail.svelte';
	import FeedbackPanel from '#lib/components/FeedbackPanel.svelte';
	import Mascot from '#lib/components/Mascot.svelte';
	import RemedialPractice from '#lib/components/RemedialPractice.svelte';
	import SceneTree from '#lib/components/SceneTree.svelte';
	import MathMd from '#lib/components/MathMd.svelte';
	import PracticePaperNav from '#lib/components/PracticePaperNav.svelte';
	import PracticeSetNav from '#lib/components/PracticeSetNav.svelte';
	import PrerequisiteClinic from '#lib/components/PrerequisiteClinic.svelte';
	import ProofWorkspace from '#lib/components/ProofWorkspace.svelte';
	import RevealCurtain from '#lib/components/RevealCurtain.svelte';
	import VisualAnchor from '#lib/components/VisualAnchor.svelte';
	import type { PaperPracticeNavigation } from '#lib/papers';
	import type { PracticeSetNavigation } from '#lib/practice-pool';
	import { rankFor, sparksForLevel, totalSparks } from '#lib/rewards';
	import { actForLevel, topicGlyph, topicLabel } from '#lib/topic';
	import type {
		AttemptResponse,
		AttemptResult,
		ProblemReveal,
		PublicProblem
	} from '#lib/types';

	let {
		data
	}: {
		data: {
			problem: PublicProblem;
			initialLevel: number;
			reveal: ProblemReveal | null;
			practiceEntry: boolean;
			practicePaper: PaperPracticeNavigation | null;
			practiceSet: PracticeSetNavigation | null;
		};
	} = $props();

	const practiceEntry = $derived(data.practiceEntry);
	let problem = $state(untrack(() => data.problem));
	let reveal = $state(untrack(() => data.reveal));

	let currentLevel = $state(untrack(() => data.initialLevel));
	let showReveal = $state(untrack(() => data.reveal !== null && data.initialLevel === 4));
	let progress = $state(untrack(() => problem.progress));
	let result = $state<AttemptResult | null>(null);
	let submitting = $state(false);
	let sparksEarned = $state(0);
	let trouble = $state('');
	let numeric = $state('');
	let multiPicks = $state<string[]>([]);
	let pairAnswers = $state<Array<boolean | null>>([null, null]);
	let picked = $state<string | null>(null);
	let bridgeChoice = $state<string | null>(null);
	let returnLevel = $state<number | null>(null);
	let prerequisiteOpen = $state(false);
	let clueOpen = $state(false);
	let buddyPrompt = $state(false);
	let feedbackEl: HTMLDivElement | undefined = $state();

	const level = $derived(problem.levels[currentLevel] ?? problem.levels[0]);
	const leanVerification = $derived(problem.meta.leanVerification);
	const shortInput = $derived(
		level.kind === 'short_answer' && 'input' in level ? level.input : 'numeric'
	);
	const activeReveal = $derived.by<ProblemReveal | null>(() => {
		if (result?.isCorrect && result.level === 4 && result.revelation) {
			return {
				revelation: result.revelation,
				promptMd: level.prompt_md,
				portfolioPromptMd: result.portfolioPromptMd ?? '',
				practice: result.practice ?? null,
				nextScene: result.nextScene ?? null
			};
		}
		return showReveal ? reveal : null;
	});
	const answered = $derived(result !== null);
	const clinic = $derived('prerequisite' in level ? level.prerequisite : undefined);
	const prerequisite = $derived(
		'concept_md' in level && level.concept_md
			? {
					concept: level.concept_md,
					source: 'source_md' in level ? level.source_md : undefined
				}
			: clinic
				? { concept: clinic.label_md, source: clinic.source_md }
				: null
	);
	const visualId = $derived(
		level.visual_id ?? (level.kind === 'choice_bridge' ? 'choice-fork' : undefined)
	);
	const clue = $derived.by(() => {
		const clueMd = 'clue_md' in level ? (level.clue_md ?? null) : null;
		if (currentLevel >= 1 && currentLevel <= 3) {
			return {
				kind: 'warmup' as const,
				clueMd,
				concept: prerequisite?.concept ?? level.label,
				source: prerequisite?.source ?? null
			};
		}
		if (currentLevel === 4) return { kind: 'final' as const, clueMd };
		return null;
	});
	const clueWarmups = $derived(
		problem.levels.filter((entry) => entry.level >= 1 && entry.level <= 3)
	);
	const canClue = $derived(clue !== null && !answered);
	const mascotMood = $derived(
		result
			? result.isCorrect
				? 'correct'
				: 'wrong'
			: clueOpen || buddyPrompt
				? 'thinking'
				: 'idle'
	);
	const branchChoices = $derived(
		result && !result.isCorrect && currentLevel >= 1 && currentLevel <= 3
			? problem.levels.filter(
					(entry) =>
						entry.level >= 1 &&
						entry.level <= 3 &&
						entry.level !== currentLevel &&
						statusOf(entry.level) !== 'locked'
				)
			: []
	);
	const sparks = $derived(totalSparks(progress));
	const rank = $derived(rankFor(sparks));
	const act = $derived(actForLevel(currentLevel));
	const nextBranch = $derived(
		result && result.nextLevel !== null && result.nextLevel < 4
			? problem.levels.find((entry) => entry.level === result?.nextLevel)
			: null
	);

	let lastProblemId = untrack(() => data.problem.id);
	let lastInitialLevel = untrack(() => data.initialLevel);
	$effect(() => {
		const next = data.problem;
		const nextInitialLevel = data.initialLevel;

		if (next.id !== lastProblemId) {
			lastProblemId = next.id;
			lastInitialLevel = nextInitialLevel;
			problem = next;
			reveal = data.reveal;
			progress = next.progress;
			currentLevel = nextInitialLevel;
			showReveal = data.reveal !== null && nextInitialLevel === 4;
			result = null;
			prerequisiteOpen = false;
			clueOpen = false;
			sparksEarned = 0;
			picked = null;
			bridgeChoice = null;
			numeric = '';
			multiPicks = [];
			pairAnswers = [null, null];
			trouble = '';
			returnLevel = null;
			return;
		}

		// A link such as ?level=2 is a client-side navigation, so the page
		// component is reused. Follow the new initial level instead of
		// silently staying on the answered branch.
		if (nextInitialLevel === lastInitialLevel) return;
		lastInitialLevel = nextInitialLevel;
		problem = next;
		reveal = data.reveal;
		progress = next.progress;
		currentLevel = nextInitialLevel;
		showReveal = data.reveal !== null && nextInitialLevel === 4;
		result = null;
		prerequisiteOpen = false;
		clueOpen = false;
		sparksEarned = 0;
		picked = null;
		bridgeChoice = null;
		numeric = '';
		multiPicks = [];
		pairAnswers = [null, null];
		trouble = '';
		returnLevel = null;
	});

	// The study buddy notices when the question has been sitting for a moment.
	// It switches to a thinking pose after 2.6s, and tapping it opens the clue.
	$effect(() => {
		const problemId = problem.id;
		const levelNumber = currentLevel;
		const waiting =
			problemId !== '' &&
			levelNumber >= 1 &&
			levelNumber <= 4 &&
			canClue &&
			!clueOpen &&
			!prerequisiteOpen;
		buddyPrompt = false;
		if (!waiting) return;
		const timer = setTimeout(() => {
			buddyPrompt = true;
		}, 2600);
		return () => clearTimeout(timer);
	});

	onMount(() => {
		const requested = new URL(window.location.href).searchParams.get('level');
		if (requested !== null && requested !== String(currentLevel)) {
			replaceLevelUrl(currentLevel);
		}
	});

	function replaceLevelUrl(value: number) {
		const url = new URL(window.location.href);
		url.searchParams.set('level', String(value));
		if (practiceEntry) url.searchParams.set('entry', 'practice');
		else url.searchParams.delete('entry');
		history.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`);
	}

	function statusOf(value: number) {
		return progress.find((entry) => entry.level === value)?.status ?? 'locked';
	}

	function reduceMotion() {
		return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	function scrollTop() {
		window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
	}

	function goTo(value: number, options: { keepReturn?: boolean } = {}) {
		if (statusOf(value) === 'locked') return;
		currentLevel = value;
		showReveal = value === 4 && statusOf(4) === 'cleared' && reveal !== null;
		result = null;
		prerequisiteOpen = false;
		clueOpen = false;
		sparksEarned = 0;
		picked = null;
		bridgeChoice = null;
		numeric = '';
		multiPicks = [];
		pairAnswers = [null, null];
		trouble = '';
		if (!options.keepReturn) returnLevel = null;
		replaceLevelUrl(value);
		scrollTop();
	}

	function pickLevel(value: number) {
		goTo(value);
	}

	async function enterScene(optionId: string) {
		if (submitting) return;
		submitting = true;
		trouble = '';
		try {
			const response = await fetch('/api/attempts', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					levelId: `${problem.id}:0`,
					response: { optionId }
				})
			});
			if (!response.ok) throw new Error('That door could not be opened just now.');
			const payload = (await response.json()) as AttemptResult;
			progress = payload.progress;
			if (payload.shortcut) {
				goTo(4);
			} else {
				await goto(`/problem/${problem.id}/branches`);
			}
		} catch (err) {
			trouble = (err as Error).message;
		} finally {
			submitting = false;
		}
	}

	async function applyResult(payload: AttemptResult, wasCleared: boolean) {
		result = payload;
		progress = payload.progress;
		sparksEarned =
			payload.isCorrect && payload.cleared && !wasCleared ? sparksForLevel(currentLevel) : 0;
		if (payload.isCorrect && payload.level === 4 && payload.revelation) {
			reveal = {
				revelation: payload.revelation,
				promptMd: level.prompt_md,
				portfolioPromptMd: payload.portfolioPromptMd ?? '',
				practice: payload.practice ?? null,
				nextScene: payload.nextScene ?? null
			};
			showReveal = true;
			await tick();
			scrollTop();
			return;
		}
		await tick();
		feedbackEl?.scrollIntoView({
			behavior: reduceMotion() ? 'auto' : 'smooth',
			block: 'start'
		});
	}

	async function submit(response: AttemptResponse, choice: string | null = null) {
		if (submitting) return;
		const wasCleared = statusOf(currentLevel) === 'cleared';
		submitting = true;
		trouble = '';
		picked = choice;
		try {
			const request = await fetch('/api/attempts', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					levelId: `${problem.id}:${currentLevel}`,
					response,
					entry: practiceEntry ? 'practice' : undefined
				})
			});
			if (!request.ok) throw new Error('That step could not be recorded just now.');
			const payload = (await request.json()) as AttemptResult;
			await applyResult(payload, wasCleared);
		} catch (err) {
			trouble = (err as Error).message;
		} finally {
			submitting = false;
		}
	}

	async function handleProofResult(payload: AttemptResult) {
		const wasCleared = statusOf(4) === 'cleared';
		await applyResult(payload, wasCleared);
	}

	async function climb() {
		if (!result) return;
		if (currentLevel >= 1 && currentLevel <= 3) {
			if (result.nextLevel === 4) {
				goTo(4);
				return;
			}
			await goto(`/problem/${problem.id}/branches`);
			return;
		}
		if (result.nextLevel !== null) goTo(result.nextLevel);
	}

	function retry() {
		result = null;
		showReveal = false;
		prerequisiteOpen = false;
		clueOpen = false;
		sparksEarned = 0;
		picked = null;
		numeric = '';
		multiPicks = [];
		pairAnswers = [null, null];
		trouble = '';
	}

	function takeRemedy() {
		if (!result?.remedy) return;
		returnLevel = 4;
		goTo(result.remedy.level, { keepReturn: true });
	}

	function returnToFinal() {
		returnLevel = null;
		goTo(4);
	}
</script>

<svelte:head>
	<title>{problem.card.title} — The Quiet Ladder</title>
</svelte:head>

{#if practiceEntry && data.practiceSet}
	<PracticeSetNav set={data.practiceSet} />
{:else if practiceEntry && data.practicePaper}
	<PracticePaperNav paper={data.practicePaper} />
{:else}
	<a href="/map" class="text-sm text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink">
		← The map
	</a>
{/if}

	{#if activeReveal}
		<header class="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
			<div class="min-w-0">
				<p class="text-[0.62rem] uppercase tracking-[0.18em] text-amber-ink">
					The reveal · {topicLabel(problem.meta.topic)}
				</p>
				<h1 class="mt-0.5 text-balance font-serif text-xl leading-tight tracking-tight text-ink sm:text-2xl">
					{problem.card.title}
				</h1>
			</div>
			<div class="hidden flex-wrap items-center gap-2 sm:flex">
				<span
					class="rounded-full border border-sand-deep px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-ink-faint"
				>
					{problem.meta.badge === 'archive' ? 'Archive' : 'Rehearsal'}
				</span>
				{#if leanVerification}
					<span
						class="rounded-full border border-teal/40 bg-teal-soft/25 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-teal"
						title={leanVerification === 'partial'
							? 'A finite core of this problem is checked in Lean; the full solution may not be formalised.'
							: 'The checked core of this problem is formalised in Lean.'}
					>
						{leanVerification === 'partial' ? 'Lean-checked core' : 'Lean-checked'}
					</span>
				{/if}
				<span
					class="rounded-full border border-amber/40 bg-amber-soft/30 px-3 py-1 text-xs text-amber-ink"
				>
					✦ {sparks} sparks · {rank.label}
				</span>
			</div>
		</header>
	{:else}
		<header class="mt-4 max-w-3xl">
			<div class="flex flex-wrap items-center gap-2">
				<span class="inline-flex items-center justify-center rounded-full bg-sand/70 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-soft">
					{topicLabel(problem.meta.topic)}
				</span>
				<span
					class="inline-flex items-center justify-center rounded-full border border-sand-deep px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink-faint"
					title={problem.meta.badge === 'archive'
						? 'A problem from the archive.'
						: 'Written for practice, not a reproduced past paper.'}
				>
					{problem.meta.badge === 'archive' ? 'Archive' : 'Rehearsal'}
				</span>
				{#if leanVerification}
					<span
						class="inline-flex items-center justify-center rounded-full border border-teal/40 bg-teal-soft/25 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-teal"
						title={leanVerification === 'partial'
							? 'A finite core of this problem is checked in Lean; the full solution may not be formalised.'
							: 'The checked core of this problem is formalised in Lean.'}
					>
						{leanVerification === 'partial' ? 'Lean-checked core' : 'Lean-checked'}
					</span>
				{/if}
				<span class="inline-flex items-center justify-center rounded-full bg-amber-soft/50 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink">
					<span class="mr-1 font-serif" aria-hidden="true">{act.glyph}</span>{act.number} · {act.title}
				</span>
				<span class="ml-auto rounded-full border border-amber/40 bg-amber-soft/30 px-3 py-1 text-xs text-amber-ink">
					✦ {sparks} sparks · {rank.label}
				</span>
			</div>

			<div class="mt-3 flex items-start gap-3">
				<span
					class="grid size-10 shrink-0 place-items-center rounded-full border border-amber/40 bg-amber-soft/40 font-serif text-xl text-amber-ink"
					aria-hidden="true"
				>
					{problem.card.icon ?? topicGlyph(problem.meta.topic)}
				</span>
				<h1 class="font-serif text-3xl leading-tight tracking-tight text-ink sm:text-4xl">
					{problem.card.title}
				</h1>
			</div>
			<div class="mt-2 text-sm leading-relaxed text-ink-soft">
				<MathMd source={problem.card.blurb_md} />
			</div>
		</header>
	{/if}

	<div class="sticky top-2 z-20 mt-4 sm:mt-5 lg:hidden">
		<ActRail
			levels={problem.levels.map((entry) => ({ level: entry.level, label: entry.label }))}
			{progress}
			current={currentLevel}
			onselect={pickLevel}
		/>
	</div>

	<div class="mt-4 grid gap-8 sm:mt-6 lg:mt-8 lg:grid-cols-[240px_1fr]">
		<aside class="hidden lg:sticky lg:top-6 lg:block lg:self-start">
			<SceneTree
				levels={problem.levels.map((entry) => ({ level: entry.level, label: entry.label }))}
				{progress}
				current={currentLevel}
				onselect={pickLevel}
			/>
			<p class="mt-5 rounded-xl border border-sand bg-card/65 p-3 text-xs leading-relaxed text-ink-faint shadow-sm">
				No timer. Leaving and returning keeps every cleared step. The warmup branches stay
				independent of the final problem, so the reveal arrives fresh.
			</p>
		</aside>

		<section class="min-w-0">
			{#if activeReveal}
				<RevealCurtain
					problemId={problem.id}
					problemTitle={problem.card.title}
					topic={problem.meta.topic}
					badge={problem.meta.badge}
					promptMd={activeReveal.promptMd}
					revelation={activeReveal.revelation}
					portfolioPromptMd={activeReveal.portfolioPromptMd}
					nextScene={activeReveal.nextScene}
					practice={activeReveal.practice}
					{sparksEarned}
				/>
			{:else}
			<div class="mb-3 flex items-center gap-3">
				<span class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">
					<span class="mr-1 font-serif" aria-hidden="true">{act.glyph}</span>{act.number}
				</span>
				<span class="h-px flex-1 bg-sand"></span>
				<span class="text-xs text-ink-faint">{act.note}</span>
			</div>
			{#key currentLevel}
				<div class="scene-in rounded-2xl border border-sand bg-card/80 p-4 shadow-sm sm:p-6">
					<div class="flex flex-wrap items-baseline justify-between gap-2">
						<p class="text-[0.68rem] uppercase tracking-[0.18em] text-amber-ink">
							Level {level.level} — {level.label}
						</p>
					{#if statusOf(level.level) === 'cleared'}
						<span class="text-[0.68rem] uppercase tracking-[0.14em] text-teal">Cleared</span>
					{:else if statusOf(level.level) === 'available'}
						<span class="text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">Open</span>
					{/if}
				</div>

				<p class="mt-3 border-l-2 border-amber/40 pl-3 text-sm italic leading-relaxed text-ink-faint">
					<MathMd source={level.thread_md} inline />
				</p>

				<div
					class="question-prompt mt-4 rounded-2xl border border-sand border-l-4 border-l-amber/70 bg-paper/80 p-4 text-lg font-medium leading-8 text-ink shadow-sm sm:p-5 sm:text-xl"
				>
					<div class="flex flex-wrap items-center justify-between gap-2">
						<p class="text-[0.64rem] uppercase tracking-[0.18em] text-amber-ink">Question</p>
						{#if canClue && clue}
							<button
								type="button"
								onclick={() => (clueOpen = !clueOpen)}
								aria-expanded={clueOpen}
								aria-controls="clue-panel"
								class="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-amber/35 bg-amber-soft/30 px-3 py-1.5 text-xs text-ink-soft transition hover:bg-amber-soft/50"
							>
								<span class="font-medium text-ink">{clueOpen ? 'Hide clue' : 'Need a clue?'}</span>
								<span class="hidden text-[0.58rem] uppercase tracking-[0.12em] text-amber-ink sm:inline">
									{clueOpen ? 'The answer stays hidden' : 'A nudge, not the answer'}
								</span>
							</button>
						{/if}
					</div>
					<div class="mt-2 flex items-start gap-3">
						<div class="min-w-0 flex-1">
							<MathMd source={level.prompt_md} />
						</div>
						<div class="w-14 shrink-0 pt-1 sm:w-20">
							{#if canClue && clue}
								<button
									type="button"
									onclick={() => (clueOpen = !clueOpen)}
									aria-expanded={clueOpen}
									aria-controls="clue-panel"
									aria-label={clueOpen ? 'Hide clue' : 'Ask your study buddy for a clue'}
									title={clueOpen ? 'Hide clue' : 'Need a clue?'}
									class="group block w-full rounded-2xl p-0.5 transition hover:scale-[1.04]"
								>
									<Mascot mood={mascotMood} />
									<span
										class="mt-0.5 block h-3 text-center text-[0.6rem] uppercase leading-none tracking-[0.1em] text-amber-ink"
									>
										{clueOpen ? 'hide' : buddyPrompt ? 'clue?' : ''}
									</span>
								</button>
							{:else}
								<Mascot mood={mascotMood} />
							{/if}
						</div>
					</div>

					{#if canClue && clue && clueOpen}
						<aside
							id="clue-panel"
							class="mt-3 rounded-xl border border-amber/30 bg-amber-soft/20 p-3 text-sm leading-relaxed text-ink-soft"
						>
							<p class="text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink">
								{clue.kind === 'warmup' ? 'A nudge, not the answer' : 'A nudge for the masterstroke'}
							</p>
							{#if clue.clueMd}
								<div class="mt-1 text-sm leading-relaxed text-ink">
									<MathMd source={clue.clueMd} />
								</div>
							{:else if clue.kind === 'warmup'}
								<p class="mt-1 font-medium text-ink">{clue.concept}</p>
							{/if}
							{#if clue.kind === 'warmup'}
								{#if clue.concept}
									<p class="mt-3 text-[0.66rem] leading-relaxed text-ink-faint">
										Concept · <span class="text-ink-soft">{clue.concept}</span>
									</p>
								{/if}
								{#if clue.source}
									<p class="mt-1 text-[0.66rem] leading-relaxed text-ink-faint">{clue.source}</p>
								{/if}
								{#if clinic}
									<button
										type="button"
										onclick={() => {
											clueOpen = false;
											prerequisiteOpen = true;
										}}
										class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-amber/40 bg-paper px-4 py-2 text-xs text-ink-soft transition hover:border-amber hover:text-ink"
									>
										Open the optional clinic
									</button>
								{/if}
							{:else}
								<p class="mt-3 text-xs leading-relaxed text-ink-faint">
									Want a fuller run-up? Revisit the warmups in order. The final problem combines
									them; no answer is shown here.
								</p>
								<div class="mt-3 grid gap-2">
									{#each clueWarmups as warmup (warmup.level)}
										<button
											type="button"
											disabled={statusOf(warmup.level) === 'locked'}
											onclick={() => {
												returnLevel = 4;
												goTo(warmup.level, { keepReturn: true });
											}}
											class="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-sand bg-paper/80 px-3 py-2 text-left text-sm text-ink transition hover:border-teal/50 hover:bg-teal-soft/20 disabled:opacity-50"
										>
											<span>
												<span class="mr-2 font-serif text-amber-ink">{warmup.level}</span>
												{warmup.label}
											</span>
											<span class="text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">
												{statusOf(warmup.level) === 'cleared' ? 'cleared' : 'open'}
											</span>
										</button>
									{/each}
								</div>
							{/if}
						</aside>
					{/if}
				</div>

				<VisualAnchor visualId={visualId} />

				{#if prerequisite}
					<div class="mt-3 flex flex-wrap items-center gap-2 text-[0.68rem]">
						{#if clinic}
							<button
								type="button"
								onclick={() => (prerequisiteOpen = !prerequisiteOpen)}
								aria-expanded={prerequisiteOpen}
								class="inline-flex min-h-11 max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-amber/35 bg-amber-soft/30 px-3 py-1 text-left text-ink-soft transition hover:bg-amber-soft/50"
							>
								<span>Prerequisite · {prerequisite.concept}</span>
								<span class="text-[0.6rem] uppercase tracking-[0.12em] text-amber-ink">
									{prerequisiteOpen ? 'Close clinic' : 'Open optional clinic'}
								</span>
							</button>
						{:else}
							<span class="inline-flex items-center justify-center rounded-full bg-amber-soft/50 px-2.5 py-1 text-ink-soft">
								Prerequisite · {prerequisite.concept}
							</span>
						{/if}
						{#if prerequisite.source}
							<span class="text-ink-faint">{prerequisite.source}</span>
						{/if}
					</div>

					{#if clinic && prerequisiteOpen}
						<PrerequisiteClinic
							problemId={problem.id}
							level={level.level}
							prerequisite={clinic}
							onclose={() => (prerequisiteOpen = false)}
						/>
					{/if}
				{/if}

				<div class="mt-6">
					{#if level.kind === 'choice_bridge'}
						<div class="grid gap-3 sm:grid-cols-2">
							{#each level.options as option (option.id)}
								{#if option.payload.type === 'ready'}
									<button
										type="button"
										disabled={submitting}
										onclick={() => enterScene(option.id)}
										class="rounded-2xl border border-teal/40 bg-teal-soft/40 p-4 text-left text-sm text-ink transition hover:border-teal hover:bg-teal-soft/60 disabled:opacity-60"
									>
										<span class="block font-serif text-base text-ink">{option.label_md}</span>
										<span class="mt-1 block text-xs text-ink-faint">
											The warmups stay open if you want them later.
										</span>
									</button>
								{:else}
									<button
										type="button"
										disabled={submitting}
										onclick={() => (bridgeChoice = option.id)}
										class="rounded-2xl border p-4 text-left text-sm transition disabled:opacity-60 {bridgeChoice ===
										option.id
											? 'border-teal bg-teal-soft/50 text-ink'
											: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/40'}"
									>
										<span class="block font-serif text-base text-ink">{option.label_md}</span>
										<span class="mt-1 block text-xs text-ink-faint">
											{option.payload.type === 'visual' ? 'Read it in ten seconds' : 'A short curated clip'}
										</span>
									</button>
								{/if}
							{/each}
						</div>

						{#if bridgeChoice}
							{@const chosen = level.options.find((option) => option.id === bridgeChoice)}
							{#if chosen?.payload.type === 'visual'}
								<div class="mt-4 rounded-xl border border-sand bg-paper/80 p-4 text-sm leading-relaxed text-ink">
									<MathMd source={chosen.payload.content_md} />
								</div>
							{:else if chosen?.payload.type === 'video'}
								<div class="mt-4 rounded-xl border border-sand bg-paper/80 p-4 text-sm text-ink-soft">
									<a
										href={chosen.payload.url}
										target="_blank"
										rel="noreferrer"
										class="text-teal underline decoration-teal/40 underline-offset-4"
									>
										Open the clip ↗
									</a>
									<p class="mt-2 text-xs leading-relaxed text-ink-faint">{chosen.payload.note}</p>
								</div>
							{/if}

							<button
								type="button"
								disabled={submitting}
								onclick={() => enterScene(bridgeChoice ?? 'visual')}
								class="mt-4 inline-flex items-center justify-center rounded-full bg-teal px-5 py-2 min-h-11 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-60"
							>
								{submitting ? 'Opening the problem…' : 'Enter the problem'}
							</button>
						{/if}
					{:else if level.kind === 'true_false'}
						<div class="flex flex-wrap gap-3">
							<button
								type="button"
								disabled={submitting || answered}
								onclick={() => submit({ value: true }, 'true')}
								class="inline-flex items-center justify-center rounded-full border px-6 py-2.5 min-h-11 text-sm transition disabled:opacity-60 {picked === 'true'
									? 'border-ink/40 bg-sand/70 text-ink'
									: 'border-sand-deep bg-paper/70 text-ink hover:border-teal/50 hover:bg-teal-soft/30'}"
							>
								True
								{#if picked === 'true'}<span class="ml-2 text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">your take</span>{/if}
							</button>
							<button
								type="button"
								disabled={submitting || answered}
								onclick={() => submit({ value: false }, 'false')}
								class="inline-flex items-center justify-center rounded-full border px-6 py-2.5 min-h-11 text-sm transition disabled:opacity-60 {picked === 'false'
									? 'border-ink/40 bg-sand/70 text-ink'
									: 'border-sand-deep bg-paper/70 text-ink hover:border-teal/50 hover:bg-teal-soft/30'}"
							>
								False
								{#if picked === 'false'}<span class="ml-2 text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">your take</span>{/if}
							</button>
						</div>
					{:else if level.kind === 'true_false_pair'}
						<div class="grid gap-3">
							{#each level.assertions as assertion, index (assertion.id)}
								<div class="rounded-xl border border-sand bg-paper/70 p-4">
									<p class="text-sm leading-relaxed text-ink">
										<span class="mr-2 font-serif text-ink-faint">{assertion.id})</span>
										<MathMd source={assertion.text_md} inline />
									</p>
									<div class="mt-3 flex flex-wrap gap-2">
										<button
											type="button"
											disabled={submitting || answered}
											onclick={() => {
												const next = [...pairAnswers];
												next[index] = true;
												pairAnswers = next;
											}}
											class="inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2 text-sm transition disabled:opacity-60 {pairAnswers[
												index
											] === true
												? 'border-teal bg-teal-soft/50 text-ink'
												: 'border-sand-deep bg-paper text-ink-soft hover:border-teal/50'}"
										>
											True
										</button>
										<button
											type="button"
											disabled={submitting || answered}
											onclick={() => {
												const next = [...pairAnswers];
												next[index] = false;
												pairAnswers = next;
											}}
											class="inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2 text-sm transition disabled:opacity-60 {pairAnswers[
												index
											] === false
												? 'border-ink/40 bg-sand/70 text-ink'
												: 'border-sand-deep bg-paper text-ink-soft hover:border-teal/50'}"
										>
											False
										</button>
									</div>
								</div>
							{/each}
							<div>
								<button
									type="button"
									disabled={submitting || answered || pairAnswers.some((value) => value === null)}
									onclick={() => {
										const first = pairAnswers[0];
										const second = pairAnswers[1];
										if (first === null || second === null) return;
										submit({ value: [first, second] });
									}}
									class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-50"
								>
									{submitting ? 'Checking both…' : 'Check both assertions'}
								</button>
							</div>
						</div>
					{:else if level.kind === 'proof'}
						<ProofWorkspace
							problemId={problem.id}
							{level}
							answered={answered}
							onresult={handleProofResult}
						/>
					{:else if level.kind === 'short_answer'}
						{#if shortInput === 'multi_choice'}
							<div class="grid gap-3">
								{#each ('options' in level ? (level.options ?? []) : []) as option, index (option.id)}
									<label
										class="flex cursor-pointer items-start gap-3 rounded-2xl border border-sand bg-paper/70 p-4 text-sm text-ink transition hover:border-teal/50"
									>
										<input
											type="checkbox"
											checked={multiPicks.includes(option.id)}
											disabled={submitting || answered}
											onchange={() => {
												multiPicks = multiPicks.includes(option.id)
													? multiPicks.filter((id) => id !== option.id)
													: [...multiPicks, option.id];
											}}
											class="mt-1 size-4 accent-teal"
										/>
										<span class="min-w-0">
											<span class="mr-1 font-serif text-ink-faint">{String.fromCharCode(65 + index)}.</span>
											<MathMd source={option.text_md} inline />
										</span>
									</label>
								{/each}
								<div>
									<button
										type="button"
										disabled={submitting || answered || multiPicks.length === 0}
										onclick={() => submit({ value: multiPicks })}
										class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-50"
									>
										{submitting ? 'Checking…' : 'Check selected answers'}
									</button>
								</div>
							</div>
						{:else}
							<form
								class="flex flex-wrap items-end gap-3"
								onsubmit={(event) => {
									event.preventDefault();
									if (numeric.trim() !== '' && !answered) submit({ value: numeric });
								}}
							>
								<label class="text-sm text-ink-soft">
									Your answer
									<input
										bind:value={numeric}
										disabled={submitting || answered}
										inputmode={shortInput === 'numeric' ? 'decimal' : 'text'}
										class="mt-2 block min-h-11 w-full min-w-40 max-w-sm rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal disabled:opacity-70"
										placeholder={shortInput === 'numeric' ? 'a number' : 'your answer'}
									/>
								</label>
								<button
									type="submit"
									disabled={submitting || answered}
									class="inline-flex items-center justify-center rounded-full bg-teal px-5 py-2 min-h-11 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-60"
								>
									{submitting ? 'Checking…' : 'Check this step'}
								</button>
							</form>
						{/if}
					{:else}
						<div class="grid gap-3">
							{#each level.options as option, index (option.id)}
								<button
									type="button"
									disabled={submitting || answered}
									onclick={() => submit({ optionId: option.id }, option.id)}
									class="flex items-start gap-3 rounded-2xl border p-4 text-left text-sm text-ink transition disabled:opacity-70 {picked ===
									option.id
										? 'border-ink/35 bg-sand/60'
										: 'border-sand bg-paper/70 hover:border-teal/50 hover:bg-teal-soft/20'}"
								>
									<span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-sand-deep text-xs text-ink-soft">
										{String.fromCharCode(65 + index)}
									</span>
									<span class="min-w-0">
										<MathMd source={option.text_md} />
										{#if picked === option.id}
											<span class="mt-1 block text-[0.62rem] uppercase tracking-[0.12em] text-ink-faint">your take</span>
										{/if}
									</span>
								</button>
							{/each}
						</div>
					{/if}

					{#if trouble}
						<p class="mt-3 text-sm text-amber-ink">{trouble}</p>
					{/if}
				</div>

				{#if result}
					<div id="feedback" class="curtain-in mt-6 scroll-mt-24" bind:this={feedbackEl}>
						<FeedbackPanel
							feedback={result.feedback}
							isCorrect={result.isCorrect}
							supportMd={result.supportMd}
						/>

						{#if !result.isCorrect && result.practiceSet}
							{#key result.practiceSet}
								<RemedialPractice
									practice={result.practiceSet}
									problemId={problem.id}
									level={currentLevel}
									onreturn={retry}
								/>
							{/key}
						{/if}

						{#if sparksEarned > 0}
							<div
								class="spark-in mt-3 inline-flex flex-wrap items-center gap-2 rounded-full border border-amber/40 bg-amber-soft/40 px-3 py-1.5 text-xs text-amber-ink"
								aria-live="polite"
							>
								<span class="font-serif text-base">✦ +{sparksEarned}</span>
								<span class="uppercase tracking-[0.12em]">
									{result.level === 4
										? 'Masterstroke sparks'
										: result.level === 0
											? 'Door sparks'
											: 'Branch cleared'}
								</span>
							</div>
						{/if}

						<div class="mt-4 flex flex-wrap items-center gap-3">
							{#if result.isCorrect}
								{#if returnLevel === 4}
									<button
										type="button"
										onclick={returnToFinal}
										class="inline-flex items-center justify-center rounded-full bg-teal px-5 py-2 min-h-11 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
									>
										Return to the final problem
									</button>
								{:else if currentLevel >= 1 && currentLevel <= 3}
									<button
										type="button"
										onclick={climb}
										class="inline-flex items-center justify-center rounded-full bg-teal px-5 py-2 min-h-11 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
									>
										{result.nextLevel === 4 ? 'Enter the Masterstroke' : 'Back to the crossroads'}
									</button>
									{#if nextBranch}
										<button
											type="button"
											onclick={() => goTo(nextBranch.level)}
											class="inline-flex items-center justify-center rounded-full border border-teal/30 bg-teal-soft/20 px-5 py-2 min-h-11 text-sm text-ink-soft transition hover:bg-teal-soft/40"
										>
											Next branch: {nextBranch.label} →
										</button>
									{/if}
								{:else if result.nextLevel !== null}
									<button
										type="button"
										onclick={climb}
										class="inline-flex items-center justify-center rounded-full bg-teal px-5 py-2 min-h-11 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
									>
										Next step
									</button>
								{/if}
							{:else}
								<button
									type="button"
									onclick={retry}
									class="inline-flex items-center justify-center rounded-full border border-sand-deep px-5 py-2 min-h-11 text-sm text-ink-soft transition hover:bg-paper"
								>
									Try another take
								</button>
								{#if branchChoices.length > 0}
									<span class="text-xs text-ink-faint">or step sideways:</span>
									{#each branchChoices as branch (branch.level)}
										<button
											type="button"
											onclick={() => goTo(branch.level)}
											class="inline-flex items-center justify-center rounded-full border border-teal/30 bg-teal-soft/20 px-5 py-2 min-h-11 text-sm text-ink-soft transition hover:bg-teal-soft/40"
										>
											{branch.label}
										</button>
									{/each}
								{/if}
								{#if result.remedy}
									<button
										type="button"
										onclick={takeRemedy}
										class="inline-flex items-center justify-center rounded-full border border-amber/40 bg-amber-soft/30 px-5 py-2 min-h-11 text-sm text-ink-soft transition hover:bg-amber-soft/50"
									>
										One short problem: {result.remedy.label}
									</button>
								{/if}
							{/if}
						</div>
					</div>
				{/if}
				</div>
			{/key}

			<p class="mt-4 text-xs leading-relaxed text-ink-faint">
				Every step can wait. Nothing here expires, and no problem is lost.
			</p>
			{/if}
		</section>
	</div>

{#if practiceEntry && data.practiceSet}
	<PracticeSetNav set={data.practiceSet} variant="floating" />
	<div class="h-20" aria-hidden="true"></div>
{:else if practiceEntry && data.practicePaper}
	<PracticePaperNav paper={data.practicePaper} variant="floating" />
	<div class="h-20" aria-hidden="true"></div>
{/if}
