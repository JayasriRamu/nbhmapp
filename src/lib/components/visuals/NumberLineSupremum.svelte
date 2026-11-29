<script lang="ts">
	let { label = 'A number line with points approaching an open endpoint at two' } = $props();
</script>

<svg
	viewBox="0 0 320 108"
	class="h-auto w-full"
	role="img"
	aria-label={label}
	preserveAspectRatio="xMidYMid meet"
>
	<title>{label}</title>
	<line x1="22" y1="66" x2="298" y2="66" class="stroke-sand-deep" stroke-width="2" />
	<line x1="62" y1="58" x2="62" y2="74" class="stroke-sand-deep" stroke-width="2" />
	<line x1="160" y1="58" x2="160" y2="74" class="stroke-sand-deep" stroke-width="2" />
	<line x1="258" y1="58" x2="258" y2="74" class="stroke-sand-deep" stroke-width="2" />
	<text x="58" y="92" class="fill-ink-faint" font-size="12">0</text>
	<text x="156" y="92" class="fill-ink-faint" font-size="12">1</text>
	<text x="254" y="92" class="fill-ink-faint" font-size="12">2</text>
	<circle cx="258" cy="66" r="6" class="fill-paper stroke-amber" stroke-width="2.5" />
	<text x="232" y="45" class="fill-amber-ink" font-size="12">sup = 2</text>
	<circle cx="160" cy="66" r="3.5" class="fill-teal" />
	<circle cx="208" cy="66" r="3.5" class="fill-teal" />
	<circle cx="230" cy="66" r="3.5" class="fill-teal" />
	<circle cx="244" cy="66" r="3.5" class="fill-teal" />
	<path d="M248 58c4-7 9-7 13 0" fill="none" class="stroke-teal" stroke-width="1.8" stroke-linecap="round" />
	<text x="82" y="44" class="fill-ink-soft" font-size="11">1, 3/2, 5/3, …</text>
	<text x="258" y="105" text-anchor="middle" class="fill-ink-faint" font-size="10">not in S</text>
</svg>
