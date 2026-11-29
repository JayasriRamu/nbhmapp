<script lang="ts">
	import BranchHub from '#lib/components/BranchHub.svelte';
	import type { NextScene, PublicProblem, VerifiedPractice } from '#lib/types';

	let {
		data
	}: {
		data: {
			problem: PublicProblem;
			nextScene: NextScene | null;
			practice: VerifiedPractice | null;
		};
	} = $props();
</script>

<svelte:head>
	<title>{data.problem.card.title} — The crossroads</title>
</svelte:head>

<BranchHub problem={data.problem} nextScene={data.nextScene} practice={data.practice} />
