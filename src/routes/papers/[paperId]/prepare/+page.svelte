<script lang="ts">
	import PaperPlanView from '#lib/components/PaperPlanView.svelte';
	import PaperPlanWizard from '#lib/components/PaperPlanWizard.svelte';
	import type { ExamCycle } from '#lib/exam-cycle';
	import {
		type PaperPlanPace,
		type PaperPlanSubject,
		type PaperPlanSummary
	} from '#lib/paper-plan';

	let {
		data
	}: {
		data: {
			paper: { id: string; shortTitle: string; exam: string; year: number; totalQuestions: number };
			subjects: PaperPlanSubject[];
			plan: PaperPlanSummary | null;
			prefill: { days: number; pace: PaperPlanPace };
			examTarget: ExamCycle;
		};
	} = $props();

	const plan = $derived(data.plan);
</script>

<svelte:head>
	<title>{plan ? 'Your paper plan' : 'Make a plan'} · {data.examTarget.label}</title>
</svelte:head>

<main class="py-2">
	{#if plan}
		<PaperPlanView paper={data.paper} {plan} examTarget={data.examTarget} />
	{:else}
		<PaperPlanWizard
			paper={data.paper}
			subjects={data.subjects}
			prefill={data.prefill}
			examTarget={data.examTarget}
		/>
	{/if}
</main>
