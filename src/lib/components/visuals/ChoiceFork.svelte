<script lang="ts">
	let { label = 'A path splitting into three possible routes' } = $props();
</script>

<svg
	viewBox="0 0 320 92"
	class="h-auto w-full"
	role="img"
	aria-label={label}
	preserveAspectRatio="xMidYMid meet"
>
	<title>{label}</title>
	<path d="M28 46h54" fill="none" class="stroke-sand-deep" stroke-width="2.5" stroke-linecap="round" />
	<path d="M82 46c28 0 28-26 56-26" fill="none" class="stroke-teal" stroke-width="2.2" stroke-linecap="round" />
	<path d="M82 46h56" fill="none" class="stroke-amber" stroke-width="2.2" stroke-linecap="round" />
	<path d="M82 46c28 0 28 26 56 26" fill="none" class="stroke-teal" stroke-width="2.2" stroke-linecap="round" />
	<circle cx="22" cy="46" r="5" class="fill-teal" />
	<circle cx="146" cy="20" r="8" class="fill-paper stroke-teal" stroke-width="2" />
	<circle cx="146" cy="46" r="8" class="fill-paper stroke-amber" stroke-width="2" />
	<circle cx="146" cy="72" r="8" class="fill-paper stroke-teal" stroke-width="2" />
	<path d="M158 20h54M158 46h54M158 72h54" fill="none" class="stroke-sand-deep" stroke-width="1.5" stroke-dasharray="4 4" />
	<text x="222" y="24" class="fill-ink-soft" font-size="11">a reason</text>
	<text x="222" y="50" class="fill-ink-soft" font-size="11">a picture</text>
	<text x="222" y="76" class="fill-ink-soft" font-size="11">a ready start</text>
</svg>
