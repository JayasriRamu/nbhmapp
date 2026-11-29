<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>Off the map — The Quiet Ladder</title>
</svelte:head>

<section class="mx-auto max-w-xl py-12 text-center">
	<p class="text-[0.68rem] uppercase tracking-[0.22em] text-amber-ink">Off the map</p>
	<h1 class="mt-3 font-serif text-4xl tracking-tight text-ink">
		{page.status === 404 ? 'That path is not on the map.' : 'The map folded for a moment.'}
	</h1>
	<p class="mt-4 text-sm leading-relaxed text-ink-soft">
		{page.error?.message ?? 'Nothing is lost. Take a breath and choose another step.'}
	</p>
	<a
		href="/map"
		class="mt-6 inline-block rounded-full bg-teal px-5 py-2 text-sm text-paper shadow-sm shadow-teal/20 transition hover:bg-teal/90"
	>
		Back to the map
	</a>
</section>
