<script lang="ts">
	type PaperTab = 'overview' | 'practice' | 'test' | 'report';

	let {
		paperId,
		active
	}: {
		paperId: string;
		active: PaperTab;
	} = $props();

	const tabs = $derived<Array<{ key: PaperTab; href: string; label: string }>>([
		{ key: 'overview', href: `/papers/${paperId}`, label: 'Overview' },
		{ key: 'practice', href: `/papers/${paperId}/practice`, label: 'Practice' },
		{ key: 'test', href: `/papers/${paperId}/test`, label: 'Real test' },
		{ key: 'report', href: `/papers/${paperId}/report`, label: 'Report' }
	]);
</script>

<nav
	class="sticky top-2 z-20 mt-4 rounded-2xl border border-sand bg-paper/95 p-1.5 shadow-sm backdrop-blur"
	aria-label="Paper sections"
>
	<div class="grid grid-cols-2 gap-1 sm:grid-cols-4">
		{#each tabs as tab (tab.key)}
			<a
				href={tab.href}
				aria-current={active === tab.key ? 'page' : undefined}
				class="flex min-h-11 items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold transition {active ===
				tab.key
					? 'bg-teal text-paper shadow-sm shadow-teal/20'
					: 'text-ink-soft hover:bg-card hover:text-ink'}"
			>
				{tab.label}
			</a>
		{/each}
	</div>
</nav>
