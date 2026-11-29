<script lang="ts">
	let { label = 'A cube collapsing along one direction onto a smaller quotient space' } = $props();
</script>

<svg
	viewBox="0 0 320 112"
	class="h-auto w-full"
	role="img"
	aria-label={label}
	preserveAspectRatio="xMidYMid meet"
>
	<title>{label}</title>
	<g class="stroke-teal" fill="none" stroke-width="2" stroke-linejoin="round">
		<path d="M42 32 92 18 142 32 142 82 92 98 42 82Z" />
		<path d="M42 32 92 46 142 32M92 46v52" class="stroke-sand-deep" stroke-width="1.5" stroke-dasharray="4 4" />
	</g>
	<path d="M158 56h48" class="stroke-amber" stroke-width="2.5" stroke-linecap="round" />
	<path d="m198 49 9 7-9 7" fill="none" class="stroke-amber" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
	<text x="158" y="44" class="fill-amber-ink" font-size="11">collapse</text>
	<g class="stroke-amber" fill="none" stroke-width="2" stroke-linejoin="round">
		<path d="M224 46 254 38 284 46 284 74 254 84 224 74Z" />
		<path d="M224 46 254 56 284 46M254 56v28" class="stroke-sand-deep" stroke-width="1.4" />
	</g>
	<text x="254" y="104" text-anchor="middle" class="fill-ink-faint" font-size="10">quotient</text>
</svg>
