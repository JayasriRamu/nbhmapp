<script lang="ts">
	import MathMd from './MathMd.svelte';
	import type { AnswerQuestion, PaperResponse } from '#lib/types';

	let {
		question,
		response,
		onchange
	}: {
		question: AnswerQuestion;
		response: PaperResponse | null;
		onchange: (next: PaperResponse) => void;
	} = $props();

	const selectedOptions = $derived(
		Array.isArray(response?.value) ? (response.value as string[]) : []
	);
	const textValue = $derived(
		typeof response?.value === 'string'
			? response.value
			: typeof response?.value === 'number'
				? String(response.value)
				: ''
	);

	function setValue(value: PaperResponse['value']) {
		onchange({ value });
	}

	function toggleOption(optionId: string) {
		const next = selectedOptions.includes(optionId)
			? selectedOptions.filter((id) => id !== optionId)
			: [...selectedOptions, optionId];
		setValue(next);
	}

	function pairAt(index: number): boolean | null {
		if (!Array.isArray(response?.value)) return null;
		const value = (response.value as (boolean | null)[])[index];
		return value === true || value === false ? value : null;
	}

	function setPair(index: number, value: boolean) {
		const pair: (boolean | null)[] = [pairAt(0), pairAt(1)];
		pair[index] = pair[index] === value ? null : value;
		setValue(pair);
	}
</script>

{#if question.kind === 'true_false_pair'}
	<div class="grid gap-3">
		{#each question.assertions ?? [] as assertion, index (assertion.id)}
			<div class="rounded-xl border border-sand bg-paper/60 p-3">
				<div class="text-sm leading-relaxed text-ink">
					<MathMd source={assertion.text_md} />
				</div>
				<div class="mt-2 flex flex-wrap gap-2">
					<button
						type="button"
						onclick={() => setPair(index, true)}
						aria-pressed={pairAt(index) === true}
						class="min-h-11 min-w-20 rounded-full border px-4 py-1.5 text-sm font-semibold transition {pairAt(
							index
						) === true
							? 'border-teal bg-teal text-paper'
							: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
					>
						True
					</button>
					<button
						type="button"
						onclick={() => setPair(index, false)}
						aria-pressed={pairAt(index) === false}
						class="min-h-11 min-w-20 rounded-full border px-4 py-1.5 text-sm font-semibold transition {pairAt(
							index
						) === false
							? 'border-amber bg-amber text-paper'
							: 'border-sand bg-card/70 text-ink-soft hover:border-amber/45'}"
					>
						False
					</button>
					{#if pairAt(index) !== null}
						<button
							type="button"
							onclick={() => setPair(index, pairAt(index) === true)}
							class="min-h-11 rounded-full px-3 py-1.5 text-xs text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
						>
							Clear
						</button>
					{/if}
				</div>
			</div>
		{/each}
		<p class="text-xs text-ink-faint">Leave an assertion blank if you do not want to mark it.</p>
	</div>
{:else if question.kind === 'mcq'}
	<div class="grid gap-2">
		{#each question.options ?? [] as option (option.id)}
			<button
				type="button"
				onclick={() => onchange({ optionId: option.id })}
				aria-pressed={response?.optionId === option.id}
				class="flex min-h-11 items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition {response?.optionId ===
				option.id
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
{:else if question.input === 'boolean'}
	<div class="flex flex-wrap gap-2">
		<button
			type="button"
			onclick={() => setValue(true)}
			aria-pressed={response?.value === true}
			class="min-h-11 min-w-24 rounded-full border px-4 py-1.5 text-sm font-semibold transition {response?.value ===
			true
				? 'border-teal bg-teal text-paper'
				: 'border-sand bg-card/70 text-ink-soft hover:border-teal/45'}"
		>
			True
		</button>
		<button
			type="button"
			onclick={() => setValue(false)}
			aria-pressed={response?.value === false}
			class="min-h-11 min-w-24 rounded-full border px-4 py-1.5 text-sm font-semibold transition {response?.value ===
			false
				? 'border-amber bg-amber text-paper'
				: 'border-sand bg-card/70 text-ink-soft hover:border-amber/45'}"
		>
			False
		</button>
		{#if response?.value === true || response?.value === false}
			<button
				type="button"
				onclick={() => setValue(null)}
				class="min-h-11 rounded-full px-3 py-1.5 text-xs text-ink-faint underline decoration-sand-deep underline-offset-4 hover:text-ink"
			>
				Clear
			</button>
		{/if}
	</div>
{:else if question.input === 'multi_choice'}
	<div class="grid gap-2">
		{#each question.options ?? [] as option (option.id)}
			<button
				type="button"
				onclick={() => toggleOption(option.id)}
				role="checkbox"
				aria-checked={selectedOptions.includes(option.id)}
				class="flex min-h-11 items-start gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition {selectedOptions.includes(
					option.id
				)
					? 'border-teal bg-teal-soft/30 text-ink'
					: 'border-sand bg-paper/60 text-ink-soft hover:border-teal/45'}"
			>
				<span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border border-sand-deep bg-paper text-xs font-bold text-ink-soft">
					{selectedOptions.includes(option.id) ? '✓' : option.id}
				</span>
				<span class="min-w-0"><MathMd source={option.text_md} inline /></span>
			</button>
		{/each}
	</div>
{:else if question.input === 'numeric'}
	<label class="block">
		<span class="text-xs uppercase tracking-[0.12em] text-ink-faint">Your answer</span>
		<input
			type="text"
			inputmode="decimal"
			value={textValue}
			oninput={(event) => setValue(event.currentTarget.value)}
			placeholder="Enter the final answer"
			class="mt-2 block min-h-11 w-full rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal"
		/>
	</label>
{:else}
	<label class="block">
		<span class="text-xs uppercase tracking-[0.12em] text-ink-faint">Your answer</span>
		<textarea
			rows="2"
			value={textValue}
			oninput={(event) => setValue(event.currentTarget.value)}
			placeholder="Enter the final answer"
			class="mt-2 block min-h-16 w-full resize-y rounded-xl border border-sand bg-paper px-3 py-2 text-ink outline-none focus:border-teal"
		></textarea>
	</label>
{/if}
