<script lang="ts">
	import ChoiceFork from './visuals/ChoiceFork.svelte';
	import CoveringSheets from './visuals/CoveringSheets.svelte';
	import CubeCollapse from './visuals/CubeCollapse.svelte';
	import NumberLineSupremum from './visuals/NumberLineSupremum.svelte';
	import SubgroupLattice from './visuals/SubgroupLattice.svelte';
	import SupremumSketch from './visuals/SupremumSketch.svelte';
	import { VISUAL_LABELS, type VisualId } from '#lib/visual-registry';

	const visuals = {
		'choice-fork': ChoiceFork,
		'covering-sheets': CoveringSheets,
		'cube-collapse': CubeCollapse,
		'number-line-supremum': NumberLineSupremum,
		'supremum-sketch': SupremumSketch,
		'cyclic-subgroups': SubgroupLattice
	} satisfies Record<VisualId, unknown>;

	let {
		visualId,
		label,
		caption,
		compact = false
	}: {
		visualId?: string;
		label?: string;
		caption?: string;
		compact?: boolean;
	} = $props();

	const Component = $derived(visualId ? visuals[visualId as VisualId] : undefined);
	const resolvedLabel = $derived(
		label ?? (visualId ? VISUAL_LABELS[visualId as VisualId] : undefined) ?? 'Mathematical diagram'
	);
</script>

{#if Component}
	<figure class="mt-3 overflow-hidden rounded-xl border border-sand bg-paper/70">
		<div class={compact ? 'px-3 py-2' : 'px-4 py-3 sm:px-5'}>
			<Component label={resolvedLabel} />
		</div>
		{#if caption}
			<figcaption class="border-t border-sand/70 px-4 py-2 text-xs leading-relaxed text-ink-faint">
				{caption}
			</figcaption>
		{/if}
	</figure>
{/if}
