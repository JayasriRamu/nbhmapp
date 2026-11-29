<script lang="ts">
	import '../app.css';
	import 'katex/dist/katex.min.css';
	import { page } from '$app/state';
	import Icon, { type IconName } from '#lib/components/Icon.svelte';
	import ResetProgress from '#lib/components/ResetProgress.svelte';
	import ThemeBar from '#lib/components/ThemeBar.svelte';

	let { children } = $props();

	const nav: Array<{ href: string; label: string; icon: IconName }> = [
		{ href: '/', label: 'Today', icon: 'today' },
		{ href: '/map', label: 'Problems', icon: 'map' },
		{ href: '/papers', label: 'Past papers', icon: 'papers' },
		{ href: '/portfolio', label: 'Gallery', icon: 'gallery' }
	];

	const path = $derived(page.url.pathname);
	const isCurrent = (href: string) =>
		href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`);
</script>

<div class="flex min-h-dvh flex-col">
	<ThemeBar />

	<header class="border-b border-sand/80 bg-paper/85 backdrop-blur">
		<div
			class="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:flex-nowrap sm:gap-3 sm:px-5 sm:py-4"
		>
			<a href="/" class="group flex min-w-0 items-baseline gap-2">
				<span class="whitespace-nowrap font-serif text-base font-semibold tracking-tight text-ink min-[360px]:text-lg sm:text-xl">
					The Quiet Ladder
				</span>
			</a>

			<nav class="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1" aria-label="Main">
				{#each nav as item (item.href)}
					<a
						href={item.href}
						aria-label={item.label}
						title={item.label}
						aria-current={isCurrent(item.href) ? 'page' : undefined}
						class="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-sm font-medium transition sm:min-w-0 sm:px-3 {isCurrent(
						item.href
					)
							? 'bg-teal text-paper shadow-sm shadow-teal/30'
							: 'text-ink-soft hover:bg-card/80 hover:text-ink'}"
					>
						<Icon name={item.icon} size={17} />
						<span class="hidden sm:inline">{item.label}</span>
					</a>
				{/each}
			</nav>
		</div>
	</header>

	<main class="mx-auto w-full max-w-5xl flex-1 px-4 py-7 sm:px-5 sm:py-8">
		{@render children()}
	</main>

	<footer class="border-t border-sand/70 bg-paper-deep/40">
		<div
			class="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs leading-relaxed text-ink-faint sm:px-5"
		>
			<p class="max-w-2xl">
				Built for curiosity. Practice stays untimed; the optional exam room keeps the official
				three-hour clock. Problems marked
				<span class="rounded-full border border-sand-deep px-1.5 py-0.5">Rehearsal</span>
				are written for practice, not reproduced past papers.
			</p>
			<ResetProgress />
		</div>
	</footer>
</div>
