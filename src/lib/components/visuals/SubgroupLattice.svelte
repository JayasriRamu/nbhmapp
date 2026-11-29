<script lang="ts">
	let { label = 'A cyclic group drawn as a hexagon with one highlighted subgroup' } = $props();
</script>

<svg
	viewBox="0 0 320 120"
	class="h-auto w-full"
	role="img"
	aria-label={label}
	preserveAspectRatio="xMidYMid meet"
>
	<title>{label}</title>
	<circle cx="160" cy="58" r="40" fill="none" class="stroke-sand-deep" stroke-width="2" />
	{#each [0, 60, 120, 180, 240, 300] as angle, index (angle)}
		{@const x = 160 + 40 * Math.cos((angle * Math.PI) / 180)}
		{@const y = 58 + 40 * Math.sin((angle * Math.PI) / 180)}
		{@const highlighted = index % 2 === 0}
		<circle
			cx={x}
			cy={y}
			r="7"
			class={highlighted ? 'fill-teal stroke-teal' : 'fill-paper stroke-sand-deep'}
			stroke-width="2"
		/>
		<text x={x} y={y + 3.5} text-anchor="middle" font-size="9" class={highlighted ? 'fill-paper' : 'fill-ink-faint'}>
			{index}
		</text>
	{/each}
	<path d="M160 18 195 38 195 78 160 98 125 78 125 38Z" fill="none" class="stroke-amber/50" stroke-width="1.2" stroke-dasharray="4 4" />
	<text x="160" y="113" text-anchor="middle" class="fill-ink-faint" font-size="11">one subgroup inside the cycle</text>
</svg>
