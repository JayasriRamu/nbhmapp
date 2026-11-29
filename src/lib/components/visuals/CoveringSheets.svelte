<script lang="ts">
	let { label = 'A base circle with three lifted sheets stacked above it' } = $props();
</script>

<svg
	viewBox="0 0 320 128"
	class="h-auto w-full"
	role="img"
	aria-label={label}
	preserveAspectRatio="xMidYMid meet"
>
	<title>{label}</title>
	<ellipse cx="160" cy="92" rx="62" ry="17" fill="none" class="stroke-ink-soft" stroke-width="2" />
	<text x="160" y="120" text-anchor="middle" class="fill-ink-faint" font-size="11">base</text>
	{#each [18, 42, 66] as y, index (y)}
		<path
			d={`M98 ${y}c0-17 124-17 124 0`}
			fill="none"
			class={index === 1 ? 'stroke-amber' : 'stroke-teal'}
			stroke-width="2.2"
		/>
		<circle cx="98" cy={y} r="3" class="fill-paper stroke-teal" stroke-width="1.5" />
		<circle cx="222" cy={y} r="3" class="fill-paper stroke-teal" stroke-width="1.5" />
	{/each}
	<line x1="160" y1="33" x2="160" y2="83" class="stroke-sand-deep" stroke-width="1.2" stroke-dasharray="3 4" />
	<text x="160" y="14" text-anchor="middle" class="fill-ink-soft" font-size="11">sheets upstairs</text>
	<text x="232" y="61" class="fill-ink-faint" font-size="10">connected cover</text>
</svg>
