<script lang="ts">
	export type MascotMood = 'idle' | 'thinking' | 'correct' | 'wrong';

	let { mood = 'idle' }: { mood?: MascotMood } = $props();

	const flowers = [
		{ x: 18, y: 38, scale: 0.92, petal: '#fbbf24', accent: '#f59e0b' },
		{ x: 23, y: 82, scale: 0.7, petal: '#5eead4', accent: '#14b8a6' },
		{ x: 99, y: 34, scale: 0.8, petal: '#f9a8d4', accent: '#ec4899' },
		{ x: 104, y: 70, scale: 1, petal: '#fbbf24', accent: '#f59e0b' },
		{ x: 40, y: 14, scale: 0.58, petal: '#5eead4', accent: '#14b8a6' },
		{ x: 86, y: 105, scale: 0.55, petal: '#f9a8d4', accent: '#ec4899' }
	];
</script>

<div
	class="mascot"
	class:mascot-correct={mood === 'correct'}
	class:mascot-wrong={mood === 'wrong'}
	class:mascot-thinking={mood === 'thinking'}
	aria-hidden="true"
>
	<svg viewBox="0 0 120 120" class="mascot-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
		<circle class="mascot-glow" cx="60" cy="62" r="52" fill="#fbbf24" opacity=".08" />
		<circle class="mascot-glow mascot-glow-teal" cx="64" cy="64" r="42" fill="#5eead4" opacity=".07" />

		<g class="mascot-blooms">
			{#each flowers as flower, index (index)}
				<g transform={`translate(${flower.x} ${flower.y}) scale(${flower.scale})`}>
					<g class="bloom" style={`animation-delay: ${80 + index * 70}ms`}>
						<circle cx="0" cy="-6" r="4.2" fill={flower.petal} />
						<circle cx="5.7" cy="-1.9" r="4.2" fill={flower.accent} />
						<circle cx="3.5" cy="4.9" r="4.2" fill={flower.petal} />
						<circle cx="-3.5" cy="4.9" r="4.2" fill={flower.accent} />
						<circle cx="-5.7" cy="-1.9" r="4.2" fill={flower.petal} />
						<circle cx="0" cy="0" r="2.8" fill="#fff7ed" />
					</g>
				</g>
			{/each}
		</g>

		<g class="mascot-character">
			<ellipse cx="60" cy="108" rx="28" ry="5.2" fill="#1f2937" opacity=".13" />

			<g class="mascot-body">
				<path
					d="M37 72c0-7 10-12 23-12s23 5 23 12v15c0 11-10 19-23 19s-23-8-23-19V72Z"
					fill="#0f766e"
					stroke="#0b5f58"
					stroke-width="2.5"
				/>
				<path
					d="M47 79c0-4 6-6 13-6s13 2 13 6v7c0 7-6 12-13 12s-13-5-13-12v-7Z"
					fill="#ccfbf1"
					opacity=".16"
				/>
				<path d="M43 75c10 4 24 4 34 0" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" />
				<path d="M43 76 38 85l7 1 3-8Z" fill="#f59e0b" />
				<path d="M38 78c-7 1-11 6-11 12" stroke="#0f766e" stroke-width="5" stroke-linecap="round" />
				<circle cx="27" cy="91" r="4.5" fill="#f8d7b6" stroke="#8b5e3c" stroke-width="1.8" />
				<path
					class="mascot-arm-right"
					d="M82 78c7 1 11 6 11 12"
					stroke="#0f766e"
					stroke-width="5"
					stroke-linecap="round"
				/>
				<circle
					class="mascot-arm-right"
					cx="93"
					cy="91"
					r="4.5"
					fill="#f8d7b6"
					stroke="#8b5e3c"
					stroke-width="1.8"
				/>
			</g>

			<g class="mascot-head">
				<g class="mascot-leaf">
					<path
						d="M60 27c-2-9 3-15 11-17 1 9-4 15-11 17Z"
						fill="#34d399"
						stroke="#0f766e"
						stroke-width="1.6"
						stroke-linejoin="round"
					/>
					<path
						d="M60 27c-7-6-14-6-20-1 6 6 13 6 20 1Z"
						fill="#6ee7b7"
						stroke="#0f766e"
						stroke-width="1.6"
						stroke-linejoin="round"
					/>
					<path d="M60 27v-4" stroke="#0f766e" stroke-width="1.6" stroke-linecap="round" />
				</g>

				<circle cx="60" cy="53" r="27" fill="#fdf2dd" stroke="#b45309" stroke-width="2.5" />
				<circle cx="50" cy="43" r="9" fill="#ffffff" opacity=".28" />
				<circle class="mascot-cheek" cx="43" cy="60" r="4.5" fill="#f59e0b" opacity=".35" />
				<circle class="mascot-cheek" cx="77" cy="60" r="4.5" fill="#f59e0b" opacity=".35" />

				<g class="mascot-face-idle">
					<circle cx="50" cy="52" r="2.8" fill="#1f2937" />
					<circle cx="70" cy="52" r="2.8" fill="#1f2937" />
					<circle cx="51" cy="51" r="0.9" fill="#ffffff" />
					<circle cx="71" cy="51" r="0.9" fill="#ffffff" />
					<path
						d="M54 61c2 2.5 10 2.5 12 0"
						stroke="#1f2937"
						stroke-width="2.2"
						stroke-linecap="round"
					/>
				</g>

				<g class="mascot-face-correct">
					<path d="M45 53c2-3 6-3 8 0" stroke="#1f2937" stroke-width="2.6" stroke-linecap="round" />
					<path d="M67 53c2-3 6-3 8 0" stroke="#1f2937" stroke-width="2.6" stroke-linecap="round" />
					<path
						d="M52 60c3 6 13 6 16 0"
						stroke="#1f2937"
						stroke-width="2.6"
						stroke-linecap="round"
					/>
				</g>

				<g class="mascot-face-wrong">
					<circle cx="50" cy="54" r="2.6" fill="#1f2937" />
					<circle cx="70" cy="54" r="2.6" fill="#1f2937" />
					<path d="M55 63h10" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round" />
				</g>
			</g>
		</g>

		<g class="mascot-thumb">
			<path d="M82 79c5-2 8-3 12-3" stroke="#0f766e" stroke-width="5" stroke-linecap="round" />
			<path
				d="M94 66c-3-6-1-12 4-12 3 0 4 2 4 5v8"
				fill="#f8d7b6"
				stroke="#8b5e3c"
				stroke-width="2"
				stroke-linejoin="round"
			/>
			<path
				d="M94 67h10c4 0 7 3 7 7v4c0 4-3 7-7 7h-5c-4 0-7-3-7-7v-4c0-4 1-7 2-7Z"
				fill="#f8d7b6"
				stroke="#8b5e3c"
				stroke-width="2"
				stroke-linejoin="round"
			/>
			<path
				d="M98 74h9M98 79h9"
				stroke="#8b5e3c"
				stroke-width="1.1"
				stroke-linecap="round"
				opacity=".35"
			/>
			<path
				d="M112 56c3 3 5 6 5 10"
				stroke="#f59e0b"
				stroke-width="2"
				stroke-linecap="round"
				opacity=".65"
			/>
			<path d="m106 48 1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4L106 48Z" fill="#fbbf24" />
		</g>

		<g class="mascot-thought">
			<circle cx="96" cy="28" r="13" fill="#fff7ed" stroke="#d97706" stroke-width="2" />
			<circle cx="84" cy="39" r="3" fill="#fff7ed" stroke="#d97706" stroke-width="1.5" />
			<circle cx="79" cy="45" r="1.8" fill="#fff7ed" stroke="#d97706" stroke-width="1.2" />
			<path
				d="M93 24c0-3 5-4 6-1 1 2-1 3-2 4-1 1-1 1-1 3"
				stroke="#92400e"
				stroke-width="2"
				stroke-linecap="round"
			/>
			<circle cx="96" cy="34" r="1.6" fill="#92400e" />
		</g>
	</svg>
</div>

<style>
	.mascot {
		display: block;
		width: 100%;
		max-width: 120px;
		margin-inline: auto;
		filter: drop-shadow(0 7px 10px rgb(15 118 110 / 0.12));
	}

	.mascot-svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.mascot-character {
		transform-box: fill-box;
		transform-origin: 50% 85%;
	}

	.mascot-leaf {
		transform-box: fill-box;
		transform-origin: bottom center;
		animation: leaf-sway 4.2s ease-in-out infinite;
	}

	.mascot-face-correct,
	.mascot-face-wrong {
		opacity: 0;
	}

	.mascot-correct .mascot-face-idle,
	.mascot-wrong .mascot-face-idle {
		opacity: 0;
	}

	.mascot-correct .mascot-face-correct,
	.mascot-wrong .mascot-face-wrong {
		opacity: 1;
	}

	.mascot-cheek {
		transform-box: fill-box;
		transform-origin: center;
		transition:
			opacity 180ms ease,
			transform 180ms ease;
	}

	.mascot-correct .mascot-cheek {
		opacity: 0.55;
		transform: scale(1.15);
	}

	.bloom {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}

	.mascot-correct .bloom {
		animation: bloom-pop 640ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.mascot-thumb {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: 15% 85%;
	}

	.mascot-correct .mascot-thumb {
		animation: thumb-pop 560ms cubic-bezier(0.22, 1, 0.36, 1) 140ms both;
	}

	.mascot-correct .mascot-arm-right {
		opacity: 0;
	}

	.mascot-thought {
		opacity: 0;
		transform: translateY(3px);
		transition:
			opacity 180ms ease,
			transform 180ms ease;
	}

	.mascot-thinking .mascot-thought {
		opacity: 1;
		transform: translateY(0);
		animation: thought-bob 2.4s ease-in-out infinite;
	}

	.mascot-correct .mascot-thought,
	.mascot-wrong .mascot-thought {
		opacity: 0;
		animation: none;
	}

	.mascot-correct .mascot-character {
		animation: mascot-hop 620ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	.mascot-correct .mascot-leaf {
		animation: leaf-cheer 620ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	@keyframes leaf-sway {
		0%,
		100% {
			transform: rotate(-2deg);
		}
		50% {
			transform: rotate(3deg);
		}
	}

	@keyframes leaf-cheer {
		0% {
			transform: rotate(0) scale(1);
		}
		40% {
			transform: rotate(-8deg) scale(1.06);
		}
		100% {
			transform: rotate(0) scale(1);
		}
	}

	@keyframes mascot-hop {
		0% {
			transform: translateY(0) rotate(0);
		}
		35% {
			transform: translateY(-6px) rotate(-1.2deg);
		}
		68% {
			transform: translateY(0) rotate(1deg);
		}
		100% {
			transform: translateY(0) rotate(0);
		}
	}

	@keyframes bloom-pop {
		0% {
			opacity: 0;
			transform: scale(0.2) rotate(-18deg);
		}
		70% {
			opacity: 1;
			transform: scale(1.12) rotate(4deg);
		}
		100% {
			opacity: 1;
			transform: scale(1) rotate(0);
		}
	}

	@keyframes thumb-pop {
		0% {
			opacity: 0;
			transform: scale(0.4) translate(4px, 6px);
		}
		70% {
			opacity: 1;
			transform: scale(1.12) translate(-1px, -1px);
		}
		100% {
			opacity: 1;
			transform: scale(1) translate(0, 0);
		}
	}

	@keyframes thought-bob {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-3px);
		}
	}
</style>
