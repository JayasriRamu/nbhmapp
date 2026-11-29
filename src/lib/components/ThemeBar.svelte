<script lang="ts">
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';
	import {
		DEFAULT_CHOICES,
		applyTheme,
		computeTheme,
		loadTheme,
		persistTheme,
		type ThemeChoice,
		type ThemeMode,
		type ThemeSettings
	} from '#lib/theme';

	let mode = $state<ThemeMode>('light');
	let light = $state<ThemeChoice>({ ...DEFAULT_CHOICES.light });
	let dark = $state<ThemeChoice>({ ...DEFAULT_CHOICES.dark });
	let ready = $state(false);

	const active = $derived(mode === 'light' ? light : dark);

	onMount(() => {
		const stored = loadTheme();
		if (stored) {
			mode = stored.mode;
			light = stored.light;
			dark = stored.dark;
		}
		ready = true;
	});

	$effect(() => {
		if (!ready) return;

		const settings: ThemeSettings = { mode, light, dark };
		const { tokens, darkSurface } = computeTheme(active);

		applyTheme(settings, tokens, darkSurface);
		persistTheme(settings, tokens, darkSurface);
	});

	function setMode(next: ThemeMode) {
		if (mode !== next) mode = next;
	}

	function setColor(kind: keyof ThemeChoice, value: string) {
		if (mode === 'light') {
			light = { ...light, [kind]: value };
		} else {
			dark = { ...dark, [kind]: value };
		}
	}

	function resetCurrent() {
		if (mode === 'light') {
			light = { ...DEFAULT_CHOICES.light };
		} else {
			dark = { ...DEFAULT_CHOICES.dark };
		}
	}
</script>

<div class="border-b border-sand/70 bg-paper-deep/50">
	<div
		class="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 py-1.5 sm:px-5"
	>
		<span class="text-[0.62rem] uppercase tracking-[0.2em] text-ink-faint sm:hidden">Theme</span>
		<span class="hidden text-[0.62rem] uppercase tracking-[0.2em] text-ink-faint sm:inline">
			Appearance
		</span>

		<div class="ml-auto flex items-center gap-1.5">
			<button
				type="button"
				onclick={() => setMode(mode === 'light' ? 'dark' : 'light')}
				title={mode === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
				aria-label={mode === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
				class="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-sand bg-card/80 text-ink-soft shadow-sm transition hover:border-teal/50 hover:text-ink"
			>
				<Icon name="moon" size={17} className="theme-icon-moon" />
				<Icon name="sun" size={17} className="theme-icon-sun" />
			</button>

			<label
				class="relative flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-sand bg-card/80 px-1.5 shadow-sm transition hover:border-teal/50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal sm:min-w-0 sm:justify-start sm:px-2"
				title="Pick a background color"
			>
				<span
					class="size-6 rounded-full border border-sand-deep shadow-inner"
					style:background-color="var(--color-paper)"
				></span>
				<span class="hidden pr-1 text-xs text-ink-soft sm:inline">Background</span>
				<input
					type="color"
					value={active.background}
					oninput={(event) => setColor('background', event.currentTarget.value)}
					class="absolute inset-0 size-full cursor-pointer opacity-0"
					aria-label="Background color"
				/>
			</label>

			<label
				class="relative flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-sand bg-card/80 px-1.5 shadow-sm transition hover:border-teal/50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal sm:min-w-0 sm:justify-start sm:px-2"
				title="Pick an accent color"
			>
				<span
					class="size-6 rounded-full border border-sand-deep shadow-inner"
					style:background-color="var(--color-teal)"
				></span>
				<span class="hidden pr-1 text-xs text-ink-soft sm:inline">Accent</span>
				<input
					type="color"
					value={active.accent}
					oninput={(event) => setColor('accent', event.currentTarget.value)}
					class="absolute inset-0 size-full cursor-pointer opacity-0"
					aria-label="Accent color"
				/>
			</label>

			<button
				type="button"
				onclick={resetCurrent}
				title="Reset this theme's colors"
				aria-label="Reset this theme's colors"
				class="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-sand bg-card/80 text-ink-soft shadow-sm transition hover:border-teal/50 hover:text-ink"
			>
				<Icon name="reset" size={17} />
			</button>
		</div>
	</div>
</div>
