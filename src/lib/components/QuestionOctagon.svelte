<script lang="ts">
	import type { PaperQuestionLink } from '#lib/papers';
	import { topicLabel } from '#lib/topic';

	let {
		questions,
		paperId,
		currentNumber = null,
		compact = false
	}: {
		questions: PaperQuestionLink[];
		paperId: string;
		currentNumber?: number | null;
		compact?: boolean;
	} = $props();

	type Group = {
		from: number;
		to: number;
		items: PaperQuestionLink[];
	};

	let page = $state(0);

	const groups = $derived.by<Group[]>(() => {
		const result: Group[] = [];
		for (let index = 0; index < questions.length; index += 8) {
			const items = questions.slice(index, index + 8);
			const first = items[0];
			const last = items[items.length - 1];
			if (!first || !last) continue;
			result.push({ from: first.number, to: last.number, items });
		}
		return result;
	});
	const activePage = $derived(Math.min(page, Math.max(0, groups.length - 1)));
	const group = $derived(groups[activePage] ?? null);
	const size = $derived(compact ? '192px' : 'clamp(224px, 26vw, 272px)');
	const radius = $derived(compact ? 36.5 : 38);
	const outlinePoints = $derived(
		Array.from({ length: 8 }, (_, index) => {
			const angle = ((-90 + index * 45) * Math.PI) / 180;
			return `${(50 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`;
		}).join(' ')
	);
	const placements = $derived.by(() => {
		const items = group?.items ?? [];
		const step = 360 / Math.max(1, items.length);
		return items.map((question, index) => {
			const angle = ((-90 + index * step) * Math.PI) / 180;
			return {
				question,
				x: 50 + radius * Math.cos(angle),
				y: 50 + radius * Math.sin(angle)
			};
		});
	});
	const solvedCount = $derived(group?.items.filter((question) => question.cleared).length ?? 0);

	$effect(() => {
		if (currentNumber === null) return;
		const index = questions.findIndex((question) => question.number === currentNumber);
		if (index >= 0) page = Math.floor(index / 8);
	});

	function rangeLabel(from: number, to: number): string {
		return from === to ? `Q${from}` : `Q${from}–${to}`;
	}

	function pageLabel(from: number, to: number): string {
		return from === to ? String(from) : `${from}–${to}`;
	}

	function pageAriaLabel(from: number, to: number): string {
		return from === to ? `Show question ${from}` : `Show questions ${from} to ${to}`;
	}

	function statusLabel(question: PaperQuestionLink): string {
		if (question.cleared) return 'solved';
		if (question.attempted) return 'in progress';
		return 'not started';
	}

	function questionClass(question: PaperQuestionLink): string {
		if (question.number === currentNumber) {
			if (question.cleared) {
				return 'border-teal bg-teal-soft text-teal shadow-sm ring-2 ring-teal/50';
			}
			if (question.attempted) {
				return 'border-teal bg-amber-soft/45 text-amber-ink shadow-sm ring-2 ring-teal/50';
			}
			return 'border-teal bg-paper text-teal shadow-sm ring-2 ring-teal/50';
		}
		if (question.cleared) {
			return 'border-teal/45 bg-teal-soft/70 text-teal hover:border-teal';
		}
		if (question.attempted) {
			return 'border-amber/50 bg-amber-soft/45 text-amber-ink hover:border-amber';
		}
		return 'border-sand-deep bg-paper text-ink-soft hover:border-teal/45 hover:bg-teal-soft/20';
	}
</script>

{#if group}
	<div class="flex flex-col items-center">
		<div class="relative mx-auto" style={`width: ${size}; height: ${size}`}>
			<svg class="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" aria-hidden="true">
				<polygon
					points={outlinePoints}
					class="fill-paper-deep/55 stroke-sand-deep"
					stroke-width="1"
					stroke-dasharray="3 3"
					stroke-linejoin="round"
				/>
			</svg>

			<div class="pointer-events-none absolute inset-0 flex items-center justify-center">
				<div
					class="flex flex-col items-center justify-center rounded-full border border-sand bg-card/95 text-center shadow-sm {compact
						? 'size-[86px]'
						: 'size-[100px]'}"
				>
					<p class="font-serif text-lg leading-none text-ink">{rangeLabel(group.from, group.to)}</p>
					<p class="mt-1 text-[0.6rem] uppercase tracking-[0.1em] text-ink-faint">
						{solvedCount}/{group.items.length} solved
					</p>
				</div>
			</div>

			{#each placements as placement (placement.question.problemId)}
				<a
					href={`/problem/${placement.question.problemId}?entry=practice&paper=${paperId}`}
					style={`left: ${placement.x}%; top: ${placement.y}%;`}
					aria-label={`Question ${placement.question.number}, ${placement.question.title}, ${topicLabel(placement.question.topic)}, ${statusLabel(placement.question)}`}
					title={`Q${placement.question.number} · ${placement.question.title} · ${topicLabel(placement.question.topic)}`}
					aria-current={placement.question.number === currentNumber ? 'page' : undefined}
					class="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-sm font-bold tabular-nums transition {questionClass(
						placement.question
					)}"
				>
					{placement.question.number}
				</a>
			{/each}
		</div>

		{#if groups.length > 1}
			<div
				class="mt-3 flex flex-wrap items-center justify-center gap-1"
				role="group"
				aria-label="Question pages"
			>
				{#each groups as entry, index (entry.from)}
					<button
						type="button"
						onclick={() => (page = index)}
						aria-pressed={index === activePage}
						aria-label={pageAriaLabel(entry.from, entry.to)}
						class="min-h-11 min-w-11 whitespace-nowrap rounded-full border px-1.5 text-[0.64rem] font-semibold tabular-nums transition {index ===
						activePage
							? 'border-teal bg-teal text-paper shadow-sm shadow-teal/20'
							: 'border-sand bg-paper/70 text-ink-soft hover:border-teal/45 hover:text-ink'}"
					>
						{pageLabel(entry.from, entry.to)}
					</button>
				{/each}
			</div>
		{/if}
	</div>
{:else}
	<p class="py-8 text-center text-sm text-ink-faint">No questions in this view.</p>
{/if}
