import type { ArchiveQuestion } from './types';

export const analysisGeometryQuestions: ArchiveQuestion[] = [
	{
		id: 'nbhm-2025-q05-norm-unit-balls',
		number: 5,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'functional-analysis/normed-spaces',
		title: 'The Unit Ball Shapes',
		blurb_md:
			'A norm ball is always convex and centrally symmetric. In the plane, that rules out one of the listed shapes.',
		icon: '◯',
		prompt_md: String.raw`Let $d$ be a metric on $\mathbb R^2$ induced by a norm. Which of the following shapes can the closed unit ball
$$\{(x,y)\in\mathbb R^2:d((x,y),(0,0))\le1\}$$
take?
(a) A rectangle
(b) An ellipse
(c) An equilateral triangle
(d) A parallelogram that is not a rectangle`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: 'A rectangle' },
			{ id: 'b', text_md: 'An ellipse' },
			{ id: 'c', text_md: 'An equilateral triangle' },
			{ id: 'd', text_md: 'A parallelogram that is not a rectangle' }
		],
		answer: { type: 'multi_choice', value: ['a', 'b', 'd'] },
		official_answer_md: '(a), (b), (d)',
		answer_variants: ['a,b,d', '(a), (b), (d)'],
		explanation_md: String.raw`A norm ball is convex and centrally symmetric. A rectangle, an ellipse, and a non-rectangular parallelogram can all occur after a suitable linear change of coordinates. An equilateral triangle is not centrally symmetric, so it cannot be a norm ball.`
	},
	{
		id: 'nbhm-2025-q13-entire-gradient',
		number: 13,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/entire-functions',
		title: 'The Harmonic Reconstruction',
		blurb_md:
			'The real part of an entire function is harmonic, and its gradient determines the imaginary part up to a constant. Integrate and use the value at zero.',
		icon: 'ℂ',
		prompt_md: String.raw`Let $f:\mathbb C\to\mathbb C$ be entire, write $f(x+iy)=u(x,y)+iv(x,y)$, and suppose
$$\frac{\partial u}{\partial x}=x^2-y^2,\qquad \frac{\partial u}{\partial y}=-2xy,$$
with $f(0)=-1$. Evaluate $f(2)$.`,
		format: 'short_answer',
		answer: { type: 'text', value: '5/3', accept: ['5/3', '1.666...', '1.667', 'five thirds'] },
		official_answer_md: '$5/3$',
		answer_variants: ['5/3', '1.667'],
		explanation_md: String.raw`Integrating the gradient gives $u=x^3/3-xy^2-1$, so $u(2,0)=8/3-1=5/3$. The Cauchy–Riemann equations give $v=x^2y-y^3/3$ with $v(0,0)=0$, so $v(2,0)=0$. Hence $f(2)=5/3$.`
	},
	{
		id: 'nbhm-2025-q30-minimum-modulus',
		number: 30,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/maximum-modulus',
		title: 'The Minimum Modulus',
		blurb_md:
			'A minimum of the modulus is not automatically an interior minimum of the function. Apply the maximum principle to a reciprocal or a zero factor.',
		icon: '|f|',
		prompt_md: String.raw`Let $f$ be holomorphic on a domain $D$, let $a\in D$, and suppose there is $r>0$ with $D(a,r)\subset D$ and $|f(a)|\le|f(z)|$ for every $z\in D(a,r)$. What is the most specific conclusion possible from this information?`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'Either f(a)=0 or f is constant',
			accept: [
				'Either f(a)=0 or f is constant',
				'f(a)=0 or f is constant',
				'either f(a)=0 or f constant',
				'f is constant or f(a)=0'
			]
		},
		official_answer_md: 'Either $f(a)=0$ or $f$ is constant.',
		answer_variants: ['f(a)=0 or f is constant', 'either zero or constant'],
		explanation_md: String.raw`If $f(a)\ne0$, then $1/f$ is holomorphic near $a$ and attains a maximum modulus at $a$. The maximum modulus principle forces $1/f$, hence $f$, to be constant on the connected component. If $f(a)=0$, the minimum is simply the zero value, and no further conclusion follows.`
	},
	{
		id: 'nbhm-2025-q31-covering-spaces',
		number: 31,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'algebraic-topology/covering-spaces',
		title: 'The Six-Fold Cover',
		blurb_md:
			'A space remembers its symmetries through the subgroups of its fundamental group. Count the covers without drawing a single one.',
		icon: '◯',
		prompt_md: String.raw`Let $X$ be path connected, locally path connected, and semi-locally simply connected. If $\pi_1(X)\cong\mathbb Z/6\mathbb Z$, how many equivalence classes of path connected covering spaces does $X$ have?`,
		format: 'short_answer',
		answer: { type: 'number', value: 4, accept: ['4', 'four'] },
		official_answer_md: '4',
		answer_variants: ['four'],
		explanation_md: String.raw`Path-connected covering spaces correspond to subgroups of $\pi_1(X)$. A cyclic group of order six has one subgroup for each positive divisor of six, so there are four.`,
		existing: true
	},
	{
		id: 'nbhm-2025-q33-l2-orthogonal-complement',
		number: 33,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'functional-analysis/hilbert-spaces',
		title: 'The Even Polynomials Complement',
		blurb_md:
			'The span of even powers is dense in the even functions. Its orthogonal complement is therefore the odd half of the space.',
		icon: '⊥',
		prompt_md: String.raw`In $L^2[-1,1]$ with the standard inner product, let
$$M=\operatorname{span}\{t^{2k}:k=0,1,2,\dots\}.$$
Find $M^\perp$, the orthogonal complement of $M$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'the set of all odd functions',
			accept: [
				'the set of all odd functions',
				'all odd functions',
				'odd functions in L2[-1,1]',
				'functions with vanishing even part',
				'the odd subspace'
			]
		},
		official_answer_md: 'The set of all odd functions in $L^2[-1,1]$.',
		answer_variants: ['all odd functions', 'the odd subspace'],
		explanation_md: String.raw`A function $g$ is orthogonal to every even power $t^{2k}$ exactly when its even part has all moments zero. The even part then vanishes, so $g$ is odd. Conversely, every odd function is orthogonal to every even power.`
	},
	{
		id: 'nbhm-2025-q34-singularities',
		number: 34,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/isolated-singularities',
		title: 'The Two Missing Values',
		blurb_md:
			'A holomorphic map that avoids two values cannot behave wildly at the puncture. Decide which statements survive.',
		icon: '∞',
		prompt_md: String.raw`Let $D^*=\{z\in\mathbb C:|z|<1,\ z\ne0\}$. Let $f:D^*\to\mathbb C\setminus\{\pm10\}$ be holomorphic. Which statements are true?
(a) $f$ always has an essential singularity at $z=0$.
(b) $f$ either has an essential singularity or a pole at $z=0$.
(c) $f$ can never have an essential singularity at $z=0$.
(d) $f$ has neither an essential singularity nor a pole at $z=0$.`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: String.raw`$f$ always has an essential singularity at $z=0$.` },
			{
				id: 'b',
				text_md: String.raw`$f$ either has an essential singularity or a pole at $z=0$.`
			},
			{ id: 'c', text_md: String.raw`$f$ can never have an essential singularity at $z=0$.` },
			{
				id: 'd',
				text_md: String.raw`$f$ has neither an essential singularity nor a pole at $z=0$.`
			}
		],
		answer: { type: 'multi_choice', value: ['c'] },
		official_answer_md: '(c)',
		answer_variants: ['c', 'only (c)'],
		explanation_md: String.raw`Picard's great theorem says an essential singularity takes every complex value with at most one exception. The target omits two values, so an essential singularity is impossible. A pole can stay outside the two omitted values near the puncture, so the other statements are not forced.`,
		existing: true
	},
	{
		id: 'nbhm-2025-q38-banach-space',
		number: 38,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis-geometry',
		topic: 'functional-analysis/banach-spaces',
		title: 'The Unconditional Basis Trap',
		blurb_md:
			'Absolute convergence is stronger than convergence, and finite-dimensional spaces are exactly the ones where every subspace is closed.',
		icon: 'B',
		prompt_md: String.raw`Let $X$ be a Banach space. Decide each assertion.
(a) For unit vectors $u_n\in X$ and real numbers $\lambda_n$, the series $\sum_n\lambda_nu_n$ converges in $X$ if and only if $\sum_n|\lambda_n|<\infty$.
(b) $X$ is finite dimensional if and only if every subspace of $X$ is closed.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`$\sum_n\lambda_nu_n$ converges in $X$ if and only if $\sum_n|\lambda_n|<\infty$.`
			},
			{
				id: 'b',
				text_md: String.raw`$X$ is finite dimensional if and only if every subspace of $X$ is closed.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, true] },
		official_answer_md: '(a) False; (b) True',
		answer_variants: ['False, True', 'F, T'],
		explanation_md: String.raw`For (a), take $X=\ell^2$, $u_n=e_n$, and $\lambda_n=1/n$. Then $\sum_n\lambda_nu_n$ converges because $\sum_n1/n^2<\infty$, but $\sum_n|\lambda_n|=\infty$. For (b), every subspace of a finite-dimensional normed space is closed. Conversely, an infinite-dimensional Banach space admits a discontinuous linear functional, whose kernel is a non-closed subspace.`
	},
	{
		id: 'nbhm-2025-q39-rational-maps',
		number: 39,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/rational-maps',
		title: 'The Rational Sector',
		blurb_md:
			'Rational maps are flexible on discs but constrained by their poles. A sector is conformally equivalent to a half-plane or strip, not to every disc intersection.',
		icon: '℘',
		prompt_md: String.raw`A rational map is a function $f=p/q$ with $p,q\in\mathbb C[z]$ sharing no zeros, defined away from the zeros of $q$. Decide each assertion.
(a) If $D$ is the intersection of two distinct intersecting open discs, then no rational function maps $D$ conformally and injectively onto a sector
$$S_a=\{re^{i\theta}:r>0,\ -a<\theta<a\}$$
for some $a\in(0,\pi)$.
(b) For any fixed open disc in $\mathbb C$, there is a rational map $p/q$ with non-constant $q$ whose image is bounded.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`No rational function maps such a lens $D$ conformally onto a sector $S_a$.`
			},
			{
				id: 'b',
				text_md: String.raw`Every open disc admits a rational map with non-constant denominator and bounded image.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, true] },
		official_answer_md: '(a) False; (b) True',
		answer_variants: ['False, True', 'F, T'],
		explanation_md: String.raw`A lens is bounded by two circular arcs meeting at two corner points. A Möbius map can send those two corners to $0$ and $\infty$ and the two arcs to straight rays, producing a sector; hence a rational map exists and (a) is false. For (b), the rational map $1/(z-c)$ with $c$ outside the disc has a non-constant denominator and is bounded on the disc.`
	}
];
