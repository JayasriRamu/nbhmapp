import type { ArchiveQuestion } from './types';

export const analysisQuestions: ArchiveQuestion[] = [
	{
		id: 'nbhm-2025-q01-function-metric-cauchy',
		number: 1,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/metric-spaces',
		title: 'The Cauchy Ridge',
		blurb_md:
			'A sequence of spikes can become close in an average metric without settling down to a continuous limit. Read the Cauchy condition and the convergence condition separately.',
		icon: '∫',
		prompt_md: String.raw`On $X=C[0,1]$ with $d(f,g)=\int_0^1 |f(x)-g(x)|\,dx$, define
$$f_n(x)=\begin{cases} n, & 0\le x\le 1/n^2,\\ 1/\sqrt{x}, & 1/n^2\le x\le 1.\end{cases}$$
Which statements are true?
(a) $(f_n)$ is not Cauchy.
(b) $(f_n)$ is Cauchy.
(c) $(f_n)$ is Cauchy but does not converge in $X$.
(d) $(f_n)$ converges in $X$.`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: String.raw`$(f_n)$ is not Cauchy.` },
			{ id: 'b', text_md: String.raw`$(f_n)$ is Cauchy.` },
			{ id: 'c', text_md: String.raw`$(f_n)$ is Cauchy but does not converge in $X$.` },
			{ id: 'd', text_md: String.raw`$(f_n)$ converges in $X$.` }
		],
		answer: { type: 'multi_choice', value: ['b', 'c'] },
		official_answer_md: '(b), (c)',
		answer_variants: ['b,c', '(b), (c)', 'b and c'],
		explanation_md: String.raw`The area between $f_n$ and $f_m$ tends to $0$, so the sequence is Cauchy. Its pointwise limit is $1/\sqrt{x}$ on $(0,1]$ with a spike at $0$; that limit is unbounded near $0$ and is not continuous on $[0,1]$. Hence the sequence is Cauchy but has no limit in $C[0,1]$ under this metric.`
	},
	{
		id: 'nbhm-2025-q02-integral-limit',
		number: 2,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/limits-and-integrals',
		title: 'The Vanishing Mass',
		blurb_md:
			'The factor $x^n$ concentrates the integrand near $1$. Track where the mass is landing, not just the pointwise limit.',
		icon: '∫',
		prompt_md: String.raw`Does $\displaystyle \lim_{n\to\infty}\int_0^1 \frac{n x^n}{1+x}\,dx$ exist? If it exists, compute it; if not, enter “limit does not exist”.`,
		format: 'short_answer',
		answer: { type: 'text', value: '1/2', accept: ['1/2', '0.5', 'one half'] },
		official_answer_md: '1/2',
		answer_variants: ['0.5', 'one half'],
		explanation_md: String.raw`Substitute $u=x^n$. The integral becomes $\int_0^1 \frac{n u^{(n-1)/n}}{n(1+u^{1/n})}\,du$, and the mass concentrates at $u=1$. Equivalently, near $x=1$ write $x^n=e^{n\log x}$; the limit is $\frac{1}{1+1}=\frac12$.`
	},
	{
		id: 'nbhm-2025-q03-loglog-series',
		number: 3,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/series',
		title: 'The Log-Log Threshold',
		blurb_md:
			'The extra log-log factor is tiny, but it can still decide convergence. Compare the exponent with the harmonic boundary.',
		icon: '∑',
		prompt_md: String.raw`For which non-zero real $k$ does
$$\sum_{n=2}^{\infty}\frac{1}{n^{1+(\log\log n)/(k\log n)}}$$
converge?`,
		format: 'short_answer',
		answer: {
			type: 'set',
			value: '(0,1)',
			accept: ['(0,1)', '0<k<1', 'k in (0,1)', '0 < k < 1', '0<k<1', 'k∈(0,1)']
		},
		official_answer_md: '$k\\in(0,1)$',
		answer_variants: ['0<k<1', 'k in (0,1)', '(0,1)'],
		explanation_md: String.raw`Write the term as $n^{-1}(\log n)^{-1/k}$. The series behaves like $\sum 1/(n(\log n)^{1/k})$, which converges exactly when $1/k>1$, i.e. $0<k<1$.`
	},
	{
		id: 'nbhm-2025-q09-function-space-metrics',
		number: 9,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/function-spaces',
		title: 'The Bounded Function Box',
		blurb_md:
			'Two metrics on the same set can disagree about boundedness, closedness, and distance. Compare the uniform metric with an averaged metric.',
		icon: '⊂',
		prompt_md: String.raw`On $C[-1,1]$, let
$$d_1(f,g)=\max_{t\in[-1,1]}|f(t)-g(t)|,\qquad d_2(f,g)=\frac12\int_{-1}^1|f(s)-g(s)|\,ds.$$
Let $A$ be the set of all continuous $f:[-1,1]\to[-1,1]$. Which statements are true?
(a) $A$ is bounded in both metrics.
(b) $\sup_{f,g\in A}d_2(f,g)<\sup_{F,G\in A}d_1(F,G)$.
(c) $A$ is closed in $(C[-1,1],d_1)$.
(d) $A$ is closed in $(C[-1,1],d_2)$.`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: String.raw`$A$ is bounded in both metrics.` },
			{ id: 'b', text_md: String.raw`$\sup_{f,g\in A}d_2(f,g)<\sup_{F,G\in A}d_1(F,G)$.` },
			{ id: 'c', text_md: String.raw`$A$ is closed in $(C[-1,1],d_1)$.` },
			{ id: 'd', text_md: String.raw`$A$ is closed in $(C[-1,1],d_2)$.` }
		],
		answer: { type: 'multi_choice', value: ['a', 'c', 'd'] },
		official_answer_md: '(a), (c), (d)',
		answer_variants: ['a,c,d', '(a), (c), (d)'],
		explanation_md: String.raw`Every function in $A$ has sup-norm at most $1$, so both distances are bounded. Uniform limits of functions valued in $[-1,1]$ stay in $A$, so $A$ is $d_1$-closed. The $d_2$-limit of such functions still lies in $A$ after choosing a continuous representative, so $A$ is also $d_2$-closed. The two suprema are both $2$, so (b) is false.`
	},
	{
		id: 'nbhm-2025-q12-piecewise-twice-differentiable',
		number: 12,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'calculus/differentiability',
		title: 'The Seam at One',
		blurb_md:
			'A piecewise function is twice differentiable only if the values, slopes, and second derivatives agree at the seam.',
		icon: '∂',
		prompt_md: String.raw`Find the triple $(a,b,c)$ for which
$$f(x)=\begin{cases}x^3-2x^2+3,&x\ge1,\\ ax^2+bx+c,&x<1,\end{cases}$$
is twice differentiable on $\mathbb R$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: '(1,-3,4)',
			accept: ['(1,-3,4)', '1,-3,4', 'a=1,b=-3,c=4', 'a=1, b=-3, c=4']
		},
		official_answer_md: '$(1,-3,4)$',
		answer_variants: ['a=1,b=-3,c=4', '1,-3,4'],
		explanation_md: String.raw`Continuity at $1$ gives $a+b+c=2$. The first derivative is $3x^2-4x$ on the right and $2ax+b$ on the left, so $2a+b=-1$. The second derivative is $6x-4$ on the right and $2a$ on the left, so $2a=2$. Thus $a=1$, then $b=-3$, and $c=4$.`
	},
	{
		id: 'nbhm-2025-q20-recurrence-closed-form',
		number: 20,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'sequences/recurrences',
		title: 'The Four-Step Recurrence',
		blurb_md:
			'The characteristic roots are $1$ and $4$. Match the two initial values to pin down the closed form.',
		icon: '↗',
		prompt_md: String.raw`Let $a_0=2$, $a_1=5$, and $a_{n+2}=5a_{n+1}-4a_n$ for all $n\ge0$. Find a closed-form expression for $a_n$ in terms of $n$.`,
		format: 'short_answer',
		answer: {
			type: 'expression',
			value: '1+4^n',
			accept: ['1+4^n', '4^n+1', '1 + 4^n', '4^n + 1']
		},
		official_answer_md: '$1+4^n$',
		answer_variants: ['4^n+1'],
		explanation_md: String.raw`The characteristic equation is $r^2-5r+4=(r-1)(r-4)=0$. Thus $a_n=A+B4^n$. The initial values give $A+B=2$ and $A+4B=5$, so $B=1$ and $A=1$. Hence $a_n=1+4^n$.`
	},
	{
		id: 'nbhm-2025-q21-ode-pair',
		number: 21,
		part: 'Part M',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'differential-equations/existence-uniqueness',
		title: 'The Vanishing Solution',
		blurb_md:
			'A differential equation can lose uniqueness where its right-hand side stops being Lipschitz.',
		icon: '∂',
		prompt_md: String.raw`Let $x$ be a non-zero solution of $x'=\sin^2(t)x^3$ with initial condition $x(0)=x_0$. Decide each assertion.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`For $x_0=0$, there are infinitely many solutions in any neighbourhood of $t=0$.`
			},
			{
				id: 'b',
				text_md: String.raw`Any nonzero solution can vanish at most once in $[0,\infty)$.`
			}
		],
		answer: { type: 'boolean_pair', value: [true, true] },
		official_answer_md: '(a) True; (b) True',
		answer_variants: ['True, True', 'T, T', '(a) T; (b) T'],
		explanation_md: String.raw`The zero solution exists, and the equation is not Lipschitz at $x=0$, so infinitely many local solutions start at $x_0=0$. For a nonzero solution, separation of variables controls each zero crossing and prevents more than one zero in $[0,\infty)$.`,
		existing: true
	},
	{
		id: 'nbhm-2025-q26-ode-cardinality',
		number: 26,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'differential-equations/autonomous-systems',
		title: 'The Fixed-Point Return',
		blurb_md:
			'Each coordinate is monotone because its derivative has the same sign as the coordinate. A non-constant solution therefore cannot return to its limiting value.',
		icon: '↻',
		prompt_md: String.raw`Let $(x(t),y(t))$ be a non-constant solution of
$$x'=\frac{x^3}{1+y^2},\qquad y'=\frac{y^3}{1+x^2},\qquad t>0,$$
and assume that the limits $x(0^+)=\lim_{t\to0^+}x(t)$ and $y(0^+)=\lim_{t\to0^+}y(t)$ exist. Let
$$T=\{t\ge0:(x(t),y(t))=(x(0^+),y(0^+))\}.$$
What is the cardinality of $T$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 1, accept: ['1', 'one'] },
		official_answer_md: '1',
		answer_variants: ['one'],
		explanation_md: String.raw`Each coordinate satisfies $x'=x^3/(1+y^2)$ or $y'=y^3/(1+x^2)$, so its derivative has the same sign as the coordinate. Thus each coordinate is monotone: a positive coordinate increases, a negative coordinate decreases, and a zero coordinate stays zero. If both coordinates returned to their limiting values at some $t>0$, both would be constant on $[0,t]$; by uniqueness for the smooth autonomous system, the solution would then be constant for all $t$, contradicting that it is non-constant. Hence the value is attained only at $t=0$, so $T$ has cardinality $1$.`
	},
	{
		id: 'nbhm-2025-q28-harmonic-fractional-part',
		number: 28,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/harmonic-sums',
		title: 'The Fractional Harmonic',
		blurb_md:
			'The fractional part of $n/j$ is $n/j$ minus its integer part. Average the integer parts, then use the Euler–Mascheroni limit.',
		icon: 'γ',
		prompt_md: String.raw`Given $\displaystyle \lim_{n\to\infty}\left(\sum_{j=1}^n\frac1j-\log n\right)=\gamma$, evaluate
$$\lim_{n\to\infty}\frac1n\sum_{j=1}^n\left\{\frac{n}{j}\right\},$$
where $\{x\}$ denotes the fractional part of $x$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: '1-γ',
			accept: ['1-γ', '1 - γ', '1-gamma', '1 - gamma', '1-\\gamma', '1 - \\gamma']
		},
		official_answer_md: '$1-\\gamma$',
		answer_variants: ['1-gamma', '1 - gamma'],
		explanation_md: String.raw`Write $\{n/j\}=n/j-\lfloor n/j\rfloor$. Averaging over $j$ gives $H_n$ minus the average of the integer parts. The divisor-sum estimate says that average is $\log n+2\gamma-1+o(1)$, while $H_n=\log n+\gamma+o(1)$. Hence the average of the fractional parts tends to $\gamma-(2\gamma-1)=1-\gamma$.`
	},
	{
		id: 'nbhm-2025-q36-a-e-continuity',
		number: 36,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'measure-theory/almost-everywhere',
		title: 'The Almost-Everywhere Trap',
		blurb_md:
			'Changing a function on a null set can destroy continuity while preserving its a.e. class. Decide whether the two assertions survive that freedom.',
		icon: 'μ',
		prompt_md: String.raw`Let $I=[0,1]$. Decide each assertion.
(a) If $f:I\to\mathbb R$ is continuous almost everywhere, then there is a continuous $g:I\to\mathbb R$ with $f=g$ almost everywhere.
(b) If $g:I\to\mathbb R$ is continuous and $f=g$ almost everywhere, then $f$ is continuous almost everywhere.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`If $f:I\to\mathbb R$ is continuous a.e., then there is a continuous $g:I\to\mathbb R$ with $f=g$ a.e.`
			},
			{
				id: 'b',
				text_md: String.raw`If $g:I\to\mathbb R$ is continuous and $f=g$ a.e., then $f$ is continuous a.e.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, false] },
		official_answer_md: '(a) False; (b) False',
		answer_variants: ['False, False', 'F, F'],
		explanation_md: String.raw`A function can be continuous a.e. but have a dense set of discontinuities, so it need not agree a.e. with a continuous function. Also, changing a continuous function on a dense null set can make it discontinuous everywhere; a.e. equality does not preserve pointwise continuity.`
	}
];
