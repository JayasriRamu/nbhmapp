<script lang="ts">
	let { label = 'A set of points below a dashed ceiling, with an unknown least upper bound' } =
		$props();
</script>

<svg
	viewBox="0 0 320 112"
	class="h-auto w-full"
	role="img"
	aria-label={label}
	preserveAspectRatio="xMidYMid meet"
>
	<title>{label}</title>
	<line x1="22" y1="82" x2="298" y2="82" class="stroke-sand-deep" stroke-width="2" />
	<line x1="22" y1="24" x2="298" y2="24" class="stroke-teal/50" stroke-width="1.5" stroke-dasharray="5 5" />
	<rect x="22" y="16" width="276" height="8" rx="4" class="fill-teal-soft/40" />
	<text x="26" y="14" class="fill-teal" font-size="10">upper bounds</text>
	<text x="26" y="102" class="fill-ink-faint" font-size="10">the set S</text>
	<circle cx="66" cy="82" r="3.5" class="fill-amber" />
	<circle cx="106" cy="82" r="3.5" class="fill-amber" />
	<circle cx="148" cy="82" r="3.5" class="fill-amber" />
	<circle cx="184" cy="82" r="3.5" class="fill-amber" />
	<circle cx="214" cy="82" r="3.5" class="fill-amber" />
	<line x1="244" y1="28" x2="244" y2="82" class="stroke-amber/60" stroke-width="1.2" stroke-dasharray="3 4" />
	<circle cx="244" cy="24" r="9" class="fill-paper stroke-amber" stroke-width="2" />
	<text x="244" y="28" text-anchor="middle" class="fill-amber-ink" font-size="11">?</text>
	<text x="252" y="52" class="fill-amber-ink" font-size="10">least one?</text>
</svg>
