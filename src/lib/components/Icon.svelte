<script lang="ts">
	export type IconName =
		| 'today'
		| 'map'
		| 'papers'
		| 'gallery'
		| 'book'
		| 'pen'
		| 'arrow-right'
		| 'arrow-left'
		| 'check'
		| 'lock'
		| 'spark'
		| 'sun'
		| 'moon'
		| 'reset'
		| 'upload';

	let {
		name,
		size = 18,
		className = ''
	}: { name: IconName; size?: number; className?: string } = $props();

	const icons: Record<IconName, string> = {
		today:
			'<circle cx="12" cy="12" r="3.6"/><path d="M12 2.8v2.2M12 19v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.8 12H5M19 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
		map: '<path d="M9 4.5 4.5 6.5v13L9 17.5l6 2 4.5-2v-13l-4.5 2-6-2Z"/><path d="M9 4.5v13M15 6.5v13"/>',
		papers:
			'<path d="M6 3.5h8.5L18 7v13.5H6z"/><path d="M14.5 3.5V7H18M9 11h6M9 14.5h6M9 18h4"/>',
		gallery:
			'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="m7 15 3-3 2.5 2.5L16 11l4 4"/><circle cx="9" cy="8.5" r="1"/>',
		book:
			'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v18H6.5A2.5 2.5 0 0 0 4 23V5.5Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v18h4.5A2.5 2.5 0 0 1 20 23V5.5Z"/>',
		pen:
			'<path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="m14.5 6.5 3 3"/>',
		'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6"/>',
		'arrow-left': '<path d="M20 12H5M11 6l-6 6 6 6"/>',
		check: '<path d="m5 12 4.5 4.5L19 7"/>',
		lock:
			'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10"/>',
		spark:
			'<path d="M12 3.5 13.8 9l5.5 1.8-5.5 1.8L12 18l-1.8-5.4L4.7 10.8 10.2 9 12 3.5Z"/>',
		sun:
			'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
		moon: '<path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z"/>',
		reset:
			'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v5h5"/>',
		upload:
			'<path d="M12 16V4.5M7.5 9 12 4.5 16.5 9"/><path d="M5 20h14"/>'
	};
</script>

<svg
	class={className}
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.7"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
>
	{@html icons[name]}
</svg>
