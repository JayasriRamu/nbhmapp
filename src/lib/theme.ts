export type ThemeMode = 'light' | 'dark';

export type ThemeChoice = {
	background: string;
	accent: string;
};

export type ThemeSettings = {
	mode: ThemeMode;
	light: ThemeChoice;
	dark: ThemeChoice;
};

export const THEME_STORAGE_KEY = 'quiet-ladder-theme';

export const DEFAULT_CHOICES: Record<ThemeMode, ThemeChoice> = {
	light: { background: '#fbf7ef', accent: '#0f766e' },
	dark: { background: '#0b1120', accent: '#2dd4bf' }
};

export const THEME_TOKEN_KEYS = [
	'--color-paper',
	'--color-paper-deep',
	'--color-card',
	'--color-ink',
	'--color-ink-soft',
	'--color-ink-faint',
	'--color-sand',
	'--color-sand-deep',
	'--color-amber',
	'--color-amber-ink',
	'--color-amber-soft',
	'--color-teal',
	'--color-teal-soft',
	'--color-indigo',
	'--color-indigo-soft',
	'--color-fog'
] as const;

export type ThemeTokenName = (typeof THEME_TOKEN_KEYS)[number];
export type ThemeTokens = Record<ThemeTokenName, string>;

type StoredTheme = ThemeSettings & {
	tokens?: Partial<Record<string, string>>;
	darkSurface?: boolean;
};

type Rgb = { r: number; g: number; b: number };

const HEX_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const WHITE = '#ffffff';
const NIGHT = '#0b1120';

function normalizeHex(value: unknown, fallback: string): string {
	if (typeof value !== 'string') return fallback;

	const input = value.trim();
	if (!HEX_PATTERN.test(input)) return fallback;
	if (input.length === 4) {
		return `#${input[1]}${input[1]}${input[2]}${input[2]}${input[3]}${input[3]}`.toLowerCase();
	}

	return input.toLowerCase();
}

function hexToRgb(hex: string): Rgb {
	const value = normalizeHex(hex, WHITE);
	return {
		r: Number.parseInt(value.slice(1, 3), 16),
		g: Number.parseInt(value.slice(3, 5), 16),
		b: Number.parseInt(value.slice(5, 7), 16)
	};
}

function channelToHex(channel: number): string {
	return Math.max(0, Math.min(255, Math.round(channel))).toString(16).padStart(2, '0');
}

function rgbToHex({ r, g, b }: Rgb): string {
	return `#${channelToHex(r)}${channelToHex(g)}${channelToHex(b)}`;
}

function mix(from: string, to: string, amount: number): string {
	const start = hexToRgb(from);
	const end = hexToRgb(to);
	const ratio = Math.max(0, Math.min(1, amount));

	return rgbToHex({
		r: start.r + (end.r - start.r) * ratio,
		g: start.g + (end.g - start.g) * ratio,
		b: start.b + (end.b - start.b) * ratio
	});
}

function linearize(channel: number): number {
	const value = channel / 255;
	return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function contrastRatio(a: string, b: string): number {
	const first = hexToRgb(a);
	const second = hexToRgb(b);
	const firstLuminance =
		0.2126 * linearize(first.r) + 0.7152 * linearize(first.g) + 0.0722 * linearize(first.b);
	const secondLuminance =
		0.2126 * linearize(second.r) + 0.7152 * linearize(second.g) + 0.0722 * linearize(second.b);
	const lighter = Math.max(firstLuminance, secondLuminance);
	const darker = Math.min(firstLuminance, secondLuminance);

	return (lighter + 0.05) / (darker + 0.05);
}

function ensureContrast(color: string, background: string, minimum = 4.5): string {
	if (contrastRatio(color, background) >= minimum) return color;

	const toward = contrastRatio(WHITE, background) >= contrastRatio(NIGHT, background) ? WHITE : NIGHT;
	for (let step = 1; step <= 20; step += 1) {
		const candidate = mix(color, toward, step / 20);
		if (contrastRatio(candidate, background) >= minimum) return candidate;
	}

	return toward;
}

export function computeTheme(choice: ThemeChoice): {
	tokens: ThemeTokens;
	darkSurface: boolean;
} {
	const background = normalizeHex(choice.background, DEFAULT_CHOICES.light.background);
	const darkSurface = contrastRatio(WHITE, background) >= contrastRatio(NIGHT, background);
	const fallbackAccent = darkSurface ? DEFAULT_CHOICES.dark.accent : DEFAULT_CHOICES.light.accent;
	const accent = ensureContrast(normalizeHex(choice.accent, fallbackAccent), background);
	const ink = darkSurface ? WHITE : NIGHT;
	const inkSoft = darkSurface ? '#cbd5e1' : '#374151';
	const inkFaint = darkSurface ? '#94a3b8' : '#64748b';
	const card = mix(background, WHITE, darkSurface ? 0.08 : 0.82);
	const paperDeep = mix(background, darkSurface ? WHITE : NIGHT, darkSurface ? 0.06 : 0.04);
	const sand = mix(background, darkSurface ? WHITE : NIGHT, darkSurface ? 0.18 : 0.11);
	const sandDeep = mix(background, darkSurface ? WHITE : NIGHT, darkSurface ? 0.28 : 0.22);
	const amber = ensureContrast(darkSurface ? '#fbbf24' : '#b45309', background);
	const amberInk = darkSurface ? '#fde68a' : '#92400e';
	const indigo = ensureContrast(darkSurface ? '#a5b4fc' : '#4338ca', background);

	return {
		darkSurface,
		tokens: {
			'--color-paper': background,
			'--color-paper-deep': paperDeep,
			'--color-card': card,
			'--color-ink': ink,
			'--color-ink-soft': inkSoft,
			'--color-ink-faint': inkFaint,
			'--color-sand': sand,
			'--color-sand-deep': sandDeep,
			'--color-amber': amber,
			'--color-amber-ink': amberInk,
			'--color-amber-soft': mix(background, amber, darkSurface ? 0.18 : 0.22),
			'--color-teal': accent,
			'--color-teal-soft': mix(background, accent, darkSurface ? 0.18 : 0.12),
			'--color-indigo': indigo,
			'--color-indigo-soft': mix(background, indigo, darkSurface ? 0.18 : 0.14),
			'--color-fog': darkSurface ? '#64748b' : '#94a3b8'
		}
	};
}

function normalizeChoice(value: unknown, fallback: ThemeChoice): ThemeChoice {
	const candidate = value !== null && typeof value === 'object' ? (value as Partial<ThemeChoice>) : {};
	return {
		background: normalizeHex(candidate.background, fallback.background),
		accent: normalizeHex(candidate.accent, fallback.accent)
	};
}

export function loadTheme(): StoredTheme | null {
	if (typeof window === 'undefined') return null;

	try {
		const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
		if (!raw) return null;

		const parsed = JSON.parse(raw) as Partial<StoredTheme> | null;
		if (parsed === null || typeof parsed !== 'object') return null;

		return {
			mode: parsed.mode === 'dark' ? 'dark' : 'light',
			light: normalizeChoice(parsed.light, DEFAULT_CHOICES.light),
			dark: normalizeChoice(parsed.dark, DEFAULT_CHOICES.dark),
			tokens:
				parsed.tokens !== null && typeof parsed.tokens === 'object' ? parsed.tokens : undefined,
			darkSurface:
				typeof parsed.darkSurface === 'boolean' ? parsed.darkSurface : undefined
		};
	} catch {
		return null;
	}
}

export function persistTheme(settings: ThemeSettings, tokens: ThemeTokens, darkSurface: boolean): void {
	if (typeof window === 'undefined') return;

	try {
		window.localStorage.setItem(
			THEME_STORAGE_KEY,
			JSON.stringify({ ...settings, tokens, darkSurface })
		);
	} catch {
		// A blocked storage area should not stop the theme from working.
	}
}

export function applyTheme(settings: ThemeSettings, tokens: ThemeTokens, darkSurface: boolean): void {
	if (typeof document === 'undefined') return;

	const root = document.documentElement;
	for (const key of THEME_TOKEN_KEYS) {
		root.style.setProperty(key, tokens[key]);
	}

	root.dataset.theme = settings.mode;
	root.style.colorScheme = darkSurface ? 'dark' : 'light';
	document
		.querySelector('meta[name="theme-color"]')
		?.setAttribute('content', tokens['--color-paper']);
}
