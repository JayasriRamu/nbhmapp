import adapterNode from '@sveltejs/adapter-node';
import adapterVercel from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Vercel sets VERCEL=1 during its build. Keeping adapter-node as the local
// default means `bun run build && bun run start` still works on a normal host.
const svelteAdapter = process.env.VERCEL ? adapterVercel() : adapterNode();

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			adapter: svelteAdapter,
			preprocess: vitePreprocess()
		})
	]
});
