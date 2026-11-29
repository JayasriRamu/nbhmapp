<script lang="ts">
	import type {
		PrerequisiteCheckResult,
		PracticeResponse,
		PublicPrerequisite
	} from '#lib/types';
	import MathMd from './MathMd.svelte';
	import VisualAnchor from './VisualAnchor.svelte';

	let {
		problemId,
		level,
		prerequisite,
		onclose
	}: {
		problemId: string;
		level: number;
		prerequisite: PublicPrerequisite;
		onclose?: () => void;
	} = $props();

	let activeIndex = $state(0);
	let picks = $state<Record<string, PracticeResponse>>({});
	let results = $state<Record<string, PrerequisiteCheckResult>>({});
	let checking = $state(false);
	let trouble = $state('');
	let finished = $state(false);

	const probe = $derived(prerequisite.probes[activeIndex]);
	const currentResult = $derived(probe ? results[probe.id] : undefined);
	const currentPick = $derived(probe ? picks[probe.id] : undefined);
	const checkedCount = $derived(
		prerequisite.probes.filter((entry) => results[entry.id]?.isCorrect).length
	);
	const lastProbe = $derived(activeIndex >= prerequisite.probes.length - 1);

	function choose(response: PracticeResponse) {
		if (!probe || currentResult) return;
		picks = { ...picks, [probe.id]: response };
	}

	function hasPick(): boolean {
		if (!probe || !currentPick) return false;
		if (currentPick.optionId) return true;
		return Array.isArray(currentPick.value)
			? currentPick.value.length > 0
			: currentPick.value !== undefined && String(currentPick.value).trim() !== '';
	}

	async function check() {
		if (!probe || !hasPick() || currentResult || checking) return;
		checking = true;
		trouble = '';
		try {
			const response = await fetch('/api/prerequisite/check', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					problemId,
					level,
					probeId: probe.id,
					optionId: currentPick?.optionId,
					value: currentPick?.value
				})
			});
			if (!response.ok) throw new Error('That probe could not be checked just now.');
			const payload = (await response.json()) as PrerequisiteCheckResult;
			results = { ...results, [probe.id]: payload };
		} catch (error) {
			trouble = (error as Error).message;
		} finally {
			checking = false;
		}
	}

	function retry() {
		if (!probe) return;
		const nextPicks = { ...picks };
		const nextResults = { ...results };
		delete nextPicks[probe.id];
		delete nextResults[probe.id];
		picks = nextPicks;
		results = nextResults;
	}

	function nextProbe() {
		if (lastProbe) {
			finished = true;
			return;
		}
		activeIndex += 1;
	}

	function previousProbe() {
		activeIndex = Math.max(0, activeIndex - 1);
		finished = false;
	}

	function close() {
		onclose?.();
	}
</script>

<section
	class="mt-4 overflow-hidden rounded-2xl border border-amber/35 bg-amber-soft/10"
	aria-labelledby="prerequisite-headline"
>
	<div class="border-b border-amber/20 bg-amber-soft/20 px-4 py-3">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div class="flex flex-wrap items-center gap-2">
				<span class="rounded-full bg-amber px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-paper">
					Optional repair
				</span>
				<span class="text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint">
					Not a gate · no sparks
				</span>
			</div>
			<button
				type="button"
				onclick={close}
				class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep bg-paper px-3 py-1.5 text-xs text-ink-soft transition hover:bg-paper-deep"
			>
				Close
			</button>
		</div>
		<h3 id="prerequisite-headline" class="mt-2 font-serif text-xl text-ink">
			<MathMd source={prerequisite.label_md} inline />
		</h3>
		<div class="mt-1 text-sm leading-relaxed text-ink-soft">
			<MathMd source={prerequisite.teach_md} />
		</div>
		<div class="mt-1 text-xs leading-relaxed text-ink-faint">
			<MathMd source={prerequisite.source_md} />
		</div>
	</div>

	<div class="px-4 py-4">
		<VisualAnchor visualId={prerequisite.visual_id} compact />

		{#if finished}
			<div class="mt-4 rounded-xl border border-teal/30 bg-teal-soft/20 p-3" aria-live="polite">
				<p class="text-[0.62rem] uppercase tracking-[0.14em] text-teal">Carry this back</p>
				<div class="mt-2 text-sm leading-relaxed text-ink">
					<MathMd source={prerequisite.teach_md} />
				</div>
				<p class="mt-2 text-xs leading-relaxed text-ink-soft">
					{checkedCount} of {prerequisite.probes.length} contrast probes landed. The clinic is
					complete for now and stays out of sparks, rank, and the reveal.
				</p>
				<div class="mt-3 flex flex-wrap gap-2">
					<button
						type="button"
						onclick={close}
						class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
					>
						Back to the problem
					</button>
					<button
						type="button"
						onclick={previousProbe}
						class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep px-4 py-2 text-sm text-ink-soft transition hover:bg-paper"
					>
						Review the last probe
					</button>
				</div>
			</div>
		{:else if probe}
			<div class="mt-4 flex flex-wrap items-center justify-between gap-2">
				<p class="text-[0.62rem] uppercase tracking-[0.14em] text-amber-ink">
					Contrast probe {activeIndex + 1} of {prerequisite.probes.length}
				</p>
				<div class="flex items-center gap-1.5" aria-hidden="true">
					{#each prerequisite.probes as entry, index (entry.id)}
						<span
							class="h-1.5 rounded-full transition-all {index === activeIndex
								? 'w-5 bg-amber'
								: results[entry.id]?.isCorrect
									? 'w-3 bg-teal'
									: 'w-1.5 bg-sand-deep'}"
						></span>
					{/each}
				</div>
			</div>

			<div class="mt-2 text-sm leading-relaxed text-ink">
				<MathMd source={probe.prompt_md} />
			</div>

			{#if probe.kind === 'mcq'}
				<div class="mt-3 grid gap-2">
					{#each probe.options ?? [] as option (option.id)}
						<button
							type="button"
							disabled={Boolean(currentResult)}
							aria-pressed={currentPick?.optionId === option.id}
							onclick={() => choose({ optionId: option.id })}
							class="flex min-h-11 items-start gap-3 rounded-xl border p-3 text-left text-sm transition disabled:opacity-80 {currentPick?.optionId ===
							option.id
								? 'border-teal bg-teal-soft/40 text-ink'
								: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/40 hover:bg-teal-soft/20'}"
						>
							<span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-sand-deep text-xs">
								{option.id.toUpperCase()}
							</span>
							<span class="min-w-0"><MathMd source={option.text_md} inline /></span>
						</button>
					{/each}
				</div>
			{:else if probe.kind === 'true_false'}
				<div class="mt-3 flex flex-wrap gap-2">
					<button
						type="button"
						disabled={Boolean(currentResult)}
						onclick={() => choose({ value: true })}
						class="inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2 text-sm transition disabled:opacity-70 {currentPick?.value ===
						true
							? 'border-teal bg-teal-soft/50 text-ink'
							: 'border-sand-deep bg-paper text-ink-soft hover:border-teal/50'}"
					>
						True
					</button>
					<button
						type="button"
						disabled={Boolean(currentResult)}
						onclick={() => choose({ value: false })}
						class="inline-flex min-h-11 items-center justify-center rounded-full border px-5 py-2 text-sm transition disabled:opacity-70 {currentPick?.value ===
						false
							? 'border-ink/40 bg-sand/70 text-ink'
							: 'border-sand-deep bg-paper text-ink-soft hover:border-teal/50'}"
					>
						False
					</button>
				</div>
			{:else}
				<label class="mt-3 block text-sm text-ink-soft">
					Your short answer
					<input
						value={typeof currentPick?.value === 'string' ? currentPick.value : ''}
						disabled={Boolean(currentResult)}
						inputmode={probe.input === 'numeric' ? 'decimal' : 'text'}
						oninput={(event) => choose({ value: event.currentTarget.value })}
						class="mt-2 block min-h-11 w-full max-w-sm rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal disabled:opacity-70"
						placeholder={probe.input === 'numeric' ? 'a number' : 'your answer'}
					/>
				</label>
			{/if}

			{#if hasPick() && !currentResult}
				<button
					type="button"
					onclick={check}
					disabled={checking}
					class="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90 disabled:opacity-60"
				>
					{checking ? 'Checking…' : 'Check this probe'}
				</button>
			{/if}

			{#if trouble}
				<p class="mt-3 rounded-lg border border-amber/35 bg-amber-soft/20 p-2.5 text-sm text-amber-ink" aria-live="polite">
					{trouble}
				</p>
			{/if}

			{#if currentResult}
				<div
					class="mt-3 rounded-xl border p-3 {currentResult.isCorrect
						? 'border-teal/35 bg-teal-soft/25'
						: 'border-amber/35 bg-amber-soft/20'}"
					aria-live="polite"
				>
					<p class="text-sm text-ink">
						{currentResult.isCorrect
							? 'Yes — that is the contrast to carry.'
							: 'The contrast is not quite there yet. Read the note, then try again or move on.'}
					</p>
					<div class="mt-2 text-sm leading-relaxed text-ink-soft">
						<MathMd source={currentResult.explanation_md} />
					</div>
					<div class="mt-3 flex flex-wrap items-center gap-2">
						{#if !currentResult.isCorrect}
							<button
								type="button"
								onclick={retry}
								class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep px-4 py-2 text-sm text-ink-soft transition hover:bg-paper"
							>
								Try this probe again
							</button>
						{/if}
						<button
							type="button"
							onclick={nextProbe}
							class="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
						>
							{lastProbe ? 'Carry this back' : 'Next contrast'}
						</button>
					</div>
				</div>
			{/if}

			<div class="mt-3 flex flex-wrap items-center justify-between gap-2">
				<button
					type="button"
					onclick={previousProbe}
					disabled={activeIndex === 0}
					class="inline-flex min-h-11 items-center justify-center rounded-full border border-sand-deep px-4 py-2 text-sm text-ink-soft transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-35"
				>
					Back
				</button>
				<button
					type="button"
					onclick={() => (finished = true)}
					class="inline-flex min-h-11 items-center justify-center px-2 py-2 text-xs text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
				>
					Skip to the note
				</button>
			</div>
		{/if}
	</div>
</section>
