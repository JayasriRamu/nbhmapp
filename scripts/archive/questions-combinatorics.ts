import type { ArchiveQuestion } from './types';

export const combinatoricsQuestions: ArchiveQuestion[] = [
	{
		id: 'nbhm-2025-q07-derangement-limit',
		number: 7,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/probability',
		title: 'The Derangement Limit',
		blurb_md:
			'The probability that a random permutation has no fixed point is the derangement count divided by $n!$. Use inclusion–exclusion and let $n$ grow.',
		icon: '!n',
		prompt_md: String.raw`For $n\ge1$, let $S_n$ be the set of permutations of $\{1,2,\dots,n\}$, and let $p_n$ be the probability that a uniformly random permutation fixes no point. Find $\displaystyle \lim_{n\to\infty}p_n$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'e^{-1}',
			accept: ['e^{-1}', 'e^-1', '1/e', 'exp(-1)', '0.367879...', '0.3679']
		},
		official_answer_md: '$e^{-1}$',
		answer_variants: ['1/e', 'e^-1', 'exp(-1)'],
		explanation_md: String.raw`Inclusion–exclusion gives
$$p_n=\sum_{k=0}^n\frac{(-1)^k}{k!},$$
which tends to $e^{-1}$.`
	},
	{
		id: 'nbhm-2025-q10-four-digit-divisible-fifteen',
		number: 10,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/counting',
		title: 'The Fifteen Filter',
		blurb_md:
			'Divisibility by $15$ means divisibility by both $3$ and $5$. The last digit is forced, and the digit sum then constrains the first three digits.',
		icon: '15',
		prompt_md: String.raw`How many $4$-digit numbers divisible by $15$ can be formed using only the digits $2,3,5,7$, with repetition allowed?`,
		format: 'short_answer',
		answer: { type: 'number', value: 21, accept: ['21'] },
		official_answer_md: '21',
		answer_variants: ['21'],
		explanation_md: String.raw`The last digit must be $5$. The remaining three digits must have a sum congruent to $1$ modulo $3$. Among the three slots, the number of ordered triples from $\{2,3,5,7\}$ with sum congruent to $1$ modulo $3$ is $21$.`
	},
	{
		id: 'nbhm-2025-q16-repeated-averages',
		number: 16,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'sequences/repeated-averaging',
		title: 'The Averaging Pyramid',
		blurb_md:
			'Repeated averaging is a binomial transform. The final value is a weighted sum of the original terms, and the weights are binomial coefficients.',
		icon: '⋮',
		prompt_md: String.raw`Start with $A_1=(2,2^2,\dots,2^n)$, where $n\ge3$. Form $A_2$ by averaging consecutive terms, then repeat on each new sequence until only one term remains. What is the final term?`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: '3^{n-1}/2^{n-2}',
			accept: [
				'3^{n-1}/2^{n-2}',
				'3^(n-1)/2^(n-2)',
				'(3^{n-1})/(2^{n-2})',
				'3^{n-1} / 2^{n-2}',
				'9*3^{n-3}/2^{n-2}'
			]
		},
		official_answer_md: '$3^{n-1}/2^{n-2}$',
		answer_variants: ['3^(n-1)/2^(n-2)', '(3^{n-1})/(2^{n-2})'],
		explanation_md: String.raw`The final term is
$$\frac{1}{2^{n-1}}\sum_{k=0}^{n-1}\binom{n-1}{k}2^{k+1}
=\frac{2}{2^{n-1}}(1+2)^{n-1}
=\frac{3^{n-1}}{2^{n-2}}.$$`
	},
	{
		id: 'nbhm-2025-q17-invertible-two-by-two',
		number: 17,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/matrices',
		title: 'The Small Determinant Hunt',
		blurb_md:
			'Count all $2\\times2$ matrices with entries in $\\{1,2,3,4\\}$, then subtract the singular ones. The determinant is a small integer.',
		icon: '2×2',
		prompt_md: String.raw`Find the number of $2\times2$ real invertible matrices whose entries are in $\{1,2,3,4\}$, allowing repetition.`,
		format: 'short_answer',
		answer: { type: 'number', value: 224, accept: ['224'] },
		official_answer_md: '224',
		answer_variants: ['224'],
		explanation_md: String.raw`There are $4^4=256$ matrices. The determinant $ad-bc$ is zero for $32$ of them, leaving $256-32=224$ invertible matrices.`
	},
	{
		id: 'nbhm-2025-q27-balls-in-boxes',
		number: 27,
		part: 'Part D',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/arrangements',
		title: 'The Colour Blocks',
		blurb_md:
			'Each colour must occupy one consecutive block. Collapse each block to one object, then account for the gaps between blocks.',
		icon: '●●',
		prompt_md: String.raw`Suppose $40$ identical empty boxes are arranged in a line. You are given $30$ balls of identical size, with $6$ balls of each of $5$ different colours. In how many ways can you put the balls into the boxes so that each box contains at most one ball and all balls of the same colour are consecutively placed in line?`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: '15!/10!',
			accept: ['15!/10!', '360360', '11*12*13*14*15', '15! / 10!']
		},
		official_answer_md: '$15!/10!$',
		answer_variants: ['360360', '11*12*13*14*15'],
		explanation_md: String.raw`With six balls of each colour, each colour forms one block of length six. Collapse the five monochromatic blocks into five ordered blocks. Arrange the blocks and the remaining $10$ empty boxes: there are $15$ objects, with the five blocks distinct and the $10$ empty boxes identical, giving $15!/10!$ arrangements.`
	}
];
