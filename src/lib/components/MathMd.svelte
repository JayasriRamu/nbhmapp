<script lang="ts">
	import { marked } from 'marked';
	import katex from 'katex';

	let { source = '', inline = false }: { source?: string; inline?: boolean } = $props();

	function render(src: string): string {
		const slots: string[] = [];

		let text = src.replace(/\$\$([\s\S]+?)\$\$/g, (_match, expr: string) => {
			slots.push(
				katex.renderToString(expr.trim(), { displayMode: true, throwOnError: false })
			);
			return `@@MATH${slots.length - 1}@@`;
		});

		text = text.replace(/\$([^$\n]+?)\$/g, (_match, expr: string) => {
			slots.push(
				katex.renderToString(expr.trim(), { displayMode: false, throwOnError: false })
			);
			return `@@MATH${slots.length - 1}@@`;
		});

		const html = inline ? text : (marked.parse(text) as string);
		return html.replace(/@@MATH(\d+)@@/g, (_match, index: string) => slots[Number(index)] ?? '');
	}

	const html = $derived(render(source));
</script>

<svelte:element this={inline ? 'span' : 'div'} class="prose-math text-[0.98rem] text-ink">
	{@html html}
</svelte:element>
