import { describe, expect, it } from 'vitest';
import { computeTheme, contrastRatio, DEFAULT_CHOICES } from '../src/lib/theme';

describe('theme tokens', () => {
	it('keeps the light defaults readable', () => {
		const { tokens, darkSurface } = computeTheme(DEFAULT_CHOICES.light);

		expect(darkSurface).toBe(false);
		expect(tokens['--color-paper']).toBe('#fbf7ef');
		expect(tokens['--color-ink']).toBe('#0b1120');
		expect(tokens['--color-card']).not.toBe(tokens['--color-paper']);
	});

	it('switches to a dark surface with light ink', () => {
		const { tokens, darkSurface } = computeTheme(DEFAULT_CHOICES.dark);

		expect(darkSurface).toBe(true);
		expect(tokens['--color-paper']).toBe('#0b1120');
		expect(tokens['--color-ink']).toBe('#ffffff');
		expect(tokens['--color-card']).not.toBe(tokens['--color-paper']);
	});

	it('lifts a low-contrast accent until it is readable', () => {
		const { tokens } = computeTheme({ background: '#fbf7ef', accent: '#fde68a' });

		expect(
			contrastRatio(tokens['--color-teal'], tokens['--color-paper'])
		).toBeGreaterThanOrEqual(4.5);
	});

	it('keeps a custom accent readable on a dark background', () => {
		const { tokens } = computeTheme({ background: '#0b1120', accent: '#1e3a8a' });

		expect(
			contrastRatio(tokens['--color-teal'], tokens['--color-paper'])
		).toBeGreaterThanOrEqual(4.5);
	});

	it('falls back safely when a stored color is malformed', () => {
		const { tokens, darkSurface } = computeTheme({ background: 'nope', accent: '' });

		expect(darkSurface).toBe(false);
		expect(tokens['--color-paper']).toBe(DEFAULT_CHOICES.light.background);
		expect(tokens['--color-teal']).toBe(DEFAULT_CHOICES.light.accent);
	});
});
