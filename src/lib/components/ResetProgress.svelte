<script lang="ts">
	import Icon from './Icon.svelte';

	let { className = '' }: { className?: string } = $props();

	let clearing = $state(false);
	let trouble = $state('');

	async function reset() {
		if (clearing) return;

		const confirmed = window.confirm(
			'Start over? This clears every cleared step, attempt, spark, and gallery note. It cannot be undone.'
		);
		if (!confirmed) return;

		clearing = true;
		trouble = '';

		try {
			const response = await fetch('/api/progress/reset', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ confirm: true })
			});
			if (!response.ok) throw new Error('Could not reset progress just now.');

			window.location.assign('/');
		} catch (err) {
			trouble = (err as Error).message;
			clearing = false;
		}
	}
</script>

<span class="inline-flex flex-wrap items-center gap-2">
	<button
		type="button"
		onclick={reset}
		disabled={clearing}
		aria-label="Start over from scratch"
		class="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-ink-faint underline decoration-sand-deep underline-offset-4 transition hover:text-ink disabled:cursor-wait disabled:opacity-60 {className}"
	>
		<Icon name="reset" size={14} />
		{clearing ? 'Starting over…' : 'Start over'}
	</button>
	{#if trouble}
		<span class="text-xs text-amber-ink">{trouble}</span>
	{/if}
</span>
