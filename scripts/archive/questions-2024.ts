import type { ArchiveQuestion } from './types';

/**
 * NBHM Combined Master's & Doctoral Scholarship Written Test, 20 January 2024.
 * Questions 1-10. The remaining batches are appended in order.
 */
export const questions2024: ArchiveQuestion[] = [
	{
		id: 'nbhm-2024-q01-parallel-cosine-solutions',
		year: 2024,
		number: 1,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'differential-equations/autonomous-systems',
		title: 'The Parallel Cosine Flow',
		blurb_md:
			'Two solutions of the same autonomous equation cannot cross. Compare their initial heights.',
		icon: 'cos',
		prompt_md: String.raw`Let $x$ be the solution of
$$x'=\cos x,\qquad x(0)=0.$$
How many real numbers $y_0\ne0$ are there such that the solution $y$ of
$$y'=\cos y,\qquad y(0)=y_0$$
satisfies $x(1)=y(1)$? If there are infinitely many, write "infinity".`,
		format: 'short_answer',
		answer: { type: 'number', value: 0, accept: ['0', 'zero', 'none'] },
		official_answer_md: '0',
		explanation_md: String.raw`Both functions solve the same autonomous equation. If $y_0>0$, uniqueness prevents $y$ from crossing $x$, so $y(t)>x(t)$ for every $t$; if $y_0<0$, then $y(t)<x(t)$ for every $t$. Hence $y(1)=x(1)$ is possible only when $y_0=0$, which is excluded.`
	},
	{
		id: 'nbhm-2024-q02-balls-in-labelled-boxes',
		year: 2024,
		number: 2,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/stars-and-bars',
		title: 'The Ten Boxes',
		blurb_md:
			'Identical balls, distinct boxes: count the weak compositions of five into ten parts.',
		icon: '5→10',
		prompt_md: String.raw`In how many different ways can one put $5$ identical balls in $10$ non-identical boxes?`,
		format: 'short_answer',
		answer: { type: 'number', value: 2002, accept: ['2002', 'C(14,5)', 'binom(14,5)'] },
		official_answer_md: '2002',
		explanation_md: String.raw`A placement is a weak composition $b_1+\cdots+b_{10}=5$. Stars and bars gives
$$\binom{5+10-1}{10-1}=\binom{14}{9}=2002.$$`
	},
	{
		id: 'nbhm-2024-q03-integer-system',
		year: 2024,
		number: 3,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'number-theory/diophantine',
		title: 'The 2024 System',
		blurb_md:
			'Subtracting the two equations factors the difference. That factorisation leaves only two cases.',
		icon: 'xy',
		prompt_md: String.raw`Find all integer solutions $(x,y,z)$ of the system
$$x+yz=2024,\qquad xy+z=2023.$$`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: '(2024,0,2023), (674,2,675)',
			accept: [
				'(2024,0,2023), (674,2,675)',
				'(2024, 0, 2023), (674, 2, 675)',
				'x=2024,y=0,z=2023; x=674,y=2,z=675'
			]
		},
		official_answer_md: '$(2024,0,2023)$ and $(674,2,675)$',
		answer_variants: ['(2024, 0, 2023) and (674, 2, 675)'],
		explanation_md: String.raw`Subtract the equations:
$$(x+yz)-(xy+z)=1\iff(1-y)(x-z)=1.$$
Thus $1-y=\pm1$. If $y=0$, then $x-z=1$, giving $(2024,0,2023)$. If $y=2$, then $x-z=-1$; solving with $x+2z=2024$ gives $z=675$ and $x=674$.`
	},
	{
		id: 'nbhm-2024-q04-root-difference-series',
		year: 2024,
		number: 4,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/series',
		title: 'The Root Difference',
		blurb_md:
			'Rationalise the difference. The terms behave like $n^{-r/2}$.',
		icon: '√n',
		prompt_md: String.raw`Find the set of all real numbers $r$ for which the series
$$\sum_{n=1}^{\infty}\left(\sqrt{n^r+1}-\sqrt{n^r}\right)$$
converges.`,
		format: 'short_answer',
		answer: {
			type: 'set',
			value: String.raw`(2,\infty)`,
			accept: ['(2,∞)', 'r > 2', 'r>2', '(2, infinity)']
		},
		official_answer_md: String.raw`$r>2$`,
		answer_variants: ['(2,∞)'],
		explanation_md: String.raw`Rationalising gives
$$\sqrt{n^r+1}-\sqrt{n^r}=\frac{1}{\sqrt{n^r+1}+\sqrt{n^r}}\sim\frac{1}{2n^{r/2}}.$$
This is comparable to $\sum n^{-r/2}$, which converges exactly when $r/2>1$, i.e. $r>2$.`
	},
	{
		id: 'nbhm-2024-q05-reciprocal-distance-sums',
		year: 2024,
		number: 5,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/uniform-continuity',
		title: 'The Reciprocal Distance Sums',
		blurb_md:
			'The denominators stay away from zero because the three base points are distinct.',
		icon: '1/d',
		prompt_md: String.raw`In a metric space $(X,d)$, take three distinct points $a_1,a_2,a_3$. Define
$$f(x)=\frac{1}{d(x,a_1)+d(x,a_2)},\qquad g(x)=\frac{1}{d(x,a_1)+d(x,a_2)+d(x,a_3)}.$$
Which statements are true?
(a) $f$ is uniformly continuous but $g$ may not be.
(b) $g$ is uniformly continuous but $f$ may not be.
(c) Both $f$ and $g$ are uniformly continuous.
(d) Neither $f$ nor $g$ may be uniformly continuous.`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: String.raw`$f$ is uniformly continuous but $g$ may not be.` },
			{ id: 'b', text_md: String.raw`$g$ is uniformly continuous but $f$ may not be.` },
			{ id: 'c', text_md: String.raw`Both $f$ and $g$ are uniformly continuous.` },
			{ id: 'd', text_md: String.raw`Neither $f$ nor $g$ may be uniformly continuous.` }
		],
		answer: { type: 'multi_choice', value: ['c'] },
		official_answer_md: '(c)',
		answer_variants: ['c', 'only (c)'],
		explanation_md: String.raw`The sums of distance functions are $1$-Lipschitz, and
$$d(x,a_1)+d(x,a_2)\ge d(a_1,a_2)>0.$$
The reciprocal map is Lipschitz on $[\delta,\infty)$ for $\delta>0$, so both $f$ and $g$ are uniformly continuous.`
	},
	{
		id: 'nbhm-2024-q06-oscillating-twice-differentiable',
		year: 2024,
		number: 6,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/differentiability',
		title: 'The Oscillating Power',
		blurb_md:
			'Differentiate twice and track the smallest exponent of $x$ that remains.',
		icon: 'x¹⁰',
		prompt_md: String.raw`With $a>0$, define $f:\mathbb R\to\mathbb R$ by
$$f(x)=\begin{cases}x^{10}\sin(x^{-a}),&x\ne0,\\0,&x=0.\end{cases}$$
Find all values of $a$ for which $f$ is twice continuously differentiable on $\mathbb R$.`,
		format: 'short_answer',
		answer: {
			type: 'set',
			value: String.raw`(0,4)`,
			accept: ['(0,4)', '0 < a < 4', '0<a<4', 'a < 4']
		},
		official_answer_md: String.raw`$0<a<4$`,
		answer_variants: ['a < 4'],
		explanation_md: String.raw`For $x\ne0$,
$$f'(x)=10x^9\sin(x^{-a})-ax^{9-a}\cos(x^{-a}),$$
and differentiating again produces terms of sizes $x^8$, $x^{8-a}$, and $x^{8-2a}$. The first two tend to $0$ for $a<8$, while the last tends to $0$ exactly when $8-2a>0$, i.e. $a<4$. At $a=4$ the term $\sin(x^{-a})$ oscillates without a limit, so the condition is $0<a<4$.`
	},
	{
		id: 'nbhm-2024-q07-cyclic-subgroups-s7',
		year: 2024,
		number: 7,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'group-theory/permutation-orders',
		title: 'The Cyclic Orders in S7',
		blurb_md:
			'An element of order $n$ exists in $S_7$ exactly when $n$ is an lcm of a partition of $7$.',
		icon: 'S₇',
		prompt_md: String.raw`For a positive integer $n$, let $\mathbb Z/n\mathbb Z$ be the cyclic group of order $n$ and let $S_7$ be the symmetric group on seven letters. How many values of $n$ admit an injective homomorphism $\mathbb Z/n\mathbb Z\to S_7$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 9, accept: ['9', 'nine'] },
		official_answer_md: '9',
		explanation_md: String.raw`An injective homomorphism from $\mathbb Z/n\mathbb Z$ into $S_7$ is the same as an element of order $n$ in $S_7$. The possible orders are the lcm's of partitions of $7$:
$$1,2,3,4,5,6,7,10,12,$$
so there are $9$ values.`
	},
	{
		id: 'nbhm-2024-q08-negative-inner-products',
		year: 2024,
		number: 8,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/inner-products',
		title: 'The Negative Gram Graph',
		blurb_md:
			'Record which pairs are non-orthogonal. The Gram matrix must be positive semidefinite.',
		icon: '⟨,⟩',
		prompt_md: String.raw`Let $E$ be an $n$-dimensional real inner-product space. Let $A=\{v_1,\dots,v_m\}\subseteq E$ be a set of unit vectors such that $\langle v_i,v_j\rangle=-1$ whenever $v_i$ and $v_j$ are not orthogonal. Let $r$ be the number of pairs $(i,j)$ with $i\ne j$ and $\langle v_i,v_j\rangle\ne0$. Which statements are true?
(a) $r$ can equal $n$ even if $A$ is linearly independent.
(b) $r$ must be at most $n$.
(c) $r$ must be at most $n/2$.
(d) $r\ne n$ if $A$ is linearly independent.`,
		format: 'multi_select',
		options: [
			{
				id: 'a',
				text_md: String.raw`$r$ can equal $n$ even if $A$ is linearly independent.`
			},
			{ id: 'b', text_md: String.raw`$r$ must be at most $n$.` },
			{ id: 'c', text_md: String.raw`$r$ must be at most $n/2$.` },
			{
				id: 'd',
				text_md: String.raw`$r\ne n$ if $A$ is linearly independent.`
			}
		],
		answer: { type: 'multi_choice', value: ['d'] },
		official_answer_md: '(d)',
		answer_variants: ['d', 'only (d)'],
		explanation_md: String.raw`The Gram matrix has $1$ on the diagonal, $-1$ on the non-orthogonal off-diagonal pairs, and $0$ elsewhere. If $A$ is linearly independent this matrix is positive definite. A Gram-matrix argument shows that $r=n$ would force a nontrivial kernel, so $r\ne n$; the other three bounds can fail for suitable examples.`
	},
	{
		id: 'nbhm-2024-q09-quartic-rational-root',
		year: 2024,
		number: 9,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'algebra/polynomials',
		title: 'The Rational Root Filter',
		blurb_md:
			'Any rational root is an integer divisor of $3$. Test the four possibilities.',
		icon: 'x⁴',
		prompt_md: String.raw`For which integers $n$ does the polynomial
$$x^4+nx+3$$
have a rational root?`,
		format: 'short_answer',
		answer: {
			type: 'set',
			value: String.raw`\{-28,-4,4,28\}`,
			accept: ['{-28,-4,4,28}', '-28, -4, 4, 28', '±4, ±28', '±28, ±4']
		},
		official_answer_md: String.raw`$n=\pm4,\pm28$`,
		answer_variants: ['±4, ±28'],
		explanation_md: String.raw`A rational root of a monic integer polynomial is an integer dividing $3$, so it is one of $\pm1,\pm3$. Substituting:
$$n=-4,4,-28,28$$
respectively. All four values work.`
	},
	{
		id: 'nbhm-2024-q10-mobius-group-order',
		year: 2024,
		number: 10,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'group-theory/mobius-transformations',
		title: 'The Möbius Pair',
		blurb_md:
			'One generator is an involution, the other has order three, and their product has order two.',
		icon: 'Möb',
		prompt_md: String.raw`Let $f,g:\mathbb R\setminus\{0,1\}\to\mathbb R\setminus\{0,1\}$ be
$$f(x)=\frac1x,\qquad g(x)=\frac{x-1}{x}.$$
What is the order of the group under composition generated by $f$ and $g$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 6, accept: ['6', 'six'] },
		official_answer_md: '6',
		explanation_md: String.raw`Directly, $f^2=\mathrm{id}$, $g^3=\mathrm{id}$, and
$$(f\circ g)(x)=\frac{x}{x-1},\qquad (f\circ g)^2=\mathrm{id}.$$
These are the standard involutions and $3$-cycle of $S_3$, so the generated group has order $6$.`
	},
	{
		id: 'nbhm-2024-q11-sum-square-window',
		year: 2024,
		number: 11,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'algebra/inequalities',
		title: 'The Sum-Square Window',
		blurb_md:
			'For fixed $c$, the pair $(a,b)$ exists exactly when a quadratic discriminant is non-negative.',
		icon: 'c',
		prompt_md: String.raw`Let $a,b,c$ be real numbers satisfying
$$a+b+c=1,\qquad a^2+b^2+c^2=1.$$
What is the difference between the maximum and minimum possible values of $c$?`,
		format: 'short_answer',
		answer: { type: 'text', value: '4/3', accept: ['4/3', '1.333...', 'four thirds'] },
		official_answer_md: String.raw`$4/3$`,
		explanation_md: String.raw`For fixed $c$, $a+b=1-c$ and $a^2+b^2=1-c^2$, so
$$ab=\frac{(a+b)^2-(a^2+b^2)}2=c(c-1).$$
Real $a,b$ exist exactly when the discriminant $(1-c)^2-4c(c-1)\ge0$, i.e. $(3c+1)(c-1)\le0$. Thus $c\in[-1/3,1]$, and the difference is $1-(-1/3)=4/3$.`
	},
	{
		id: 'nbhm-2024-q12-arithmetic-progression-quadratics',
		year: 2024,
		number: 12,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'algebra/polynomials',
		title: 'The AP Quadratics',
		blurb_md:
			'If the integer roots are $r,s$, the arithmetic-progression condition turns into a factorisation.',
		icon: 'x²',
		prompt_md: String.raw`How many monic quadratic polynomials $p(x)=x^2+bx+c$ have integer zeros and coefficients $1,b,c$ in arithmetic progression?`,
		format: 'short_answer',
		answer: { type: 'number', value: 2, accept: ['2', 'two'] },
		official_answer_md: '2',
		explanation_md: String.raw`Let the integer roots be $r,s$. Then $b=-(r+s)$ and $c=rs$. The progression condition $2b=1+c$ becomes
$$rs=-2(r+s)-1\iff(r+2)(s+2)=3.$$
The factor pairs give the root sets $\{-1,1\}$ and $\{-5,-3\}$, hence the two polynomials $x^2-1$ and $x^2+8x+15$.`
	},
	{
		id: 'nbhm-2024-q13-cube-equilateral-probability',
		year: 2024,
		number: 13,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/probability',
		title: 'The Cube Triangle',
		blurb_md:
			'Equilateral triangles in a cube are exactly the neighbour triples of the eight vertices.',
		icon: '△',
		prompt_md: String.raw`Three distinct points are chosen uniformly at random from the vertices of a cube in $\mathbb R^3$. What is the probability that they form an equilateral triangle?`,
		format: 'short_answer',
		answer: { type: 'text', value: '1/7', accept: ['1/7', '8/56', 'one seventh'] },
		official_answer_md: String.raw`$1/7$`,
		explanation_md: String.raw`There are $\binom83=56$ triples of vertices. An equilateral triangle is formed by the three neighbours of a vertex; there are $8$ such triangles, one for each vertex. Hence the probability is $8/56=1/7$.`
	},
	{
		id: 'nbhm-2024-q14-negative-inner-product-bases',
		year: 2024,
		number: 14,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/inner-products',
		title: 'The Negative Basis Count',
		blurb_md:
			'Any $n$ of the $n+1$ vectors are independent. A dependence would give an impossible sign in the inner product.',
		icon: 'n+1',
		prompt_md: String.raw`Let $A=\{e_1,e_2,\dots,e_{n+1}\}$ be a collection of $n+1$ vectors in $\mathbb R^n$ satisfying $\langle e_i,e_j\rangle<0$ for $i\ne j$, where $\langle\cdot,\cdot\rangle$ is some inner product. How many subsets of $A$ form a basis of $\mathbb R^n$?`,
		format: 'short_answer',
		answer: { type: 'expression', value: 'n+1', accept: ['n+1', 'n + 1'] },
		official_answer_md: String.raw`$n+1$`,
		explanation_md: String.raw`Every $n$-element subset is a basis. If $n$ of the vectors were dependent, split a nontrivial relation into its positive and negative coefficient parts. The two resulting vectors have equal value, but their inner product is both non-negative and a sum of strictly negative terms, a contradiction. There are $n+1$ such subsets.`
	},
	{
		id: 'nbhm-2024-q15-composed-rotations',
		year: 2024,
		number: 15,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'geometry/rotations',
		title: 'The Two Rotation Centres',
		blurb_md:
			'Compose the rotations in complex coordinates and solve for the fixed point.',
		icon: 'R²',
		prompt_md: String.raw`Let $R_1$ be the anticlockwise rotation in the plane about $(0,0)$ by an angle $\alpha$, and let $R_2$ be the anticlockwise rotation about $(2,0)$ by $\alpha$. If $\alpha\ne n\pi$ for every integer $n$, then $R_2\circ R_1$ is a rotation about the point ...`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: '(1, -tan(α/2))',
			accept: [
				'(1, -tan(α/2))',
				'(1,-tan(alpha/2))',
				'(1, (cos α - 1)/sin α)',
				'(1, (cos(alpha)-1)/sin(alpha))'
			]
		},
		official_answer_md: String.raw`$(1,-\tan(\alpha/2))$`,
		answer_variants: ['(1, (cos α − 1)/sin α)'],
		explanation_md: String.raw`In complex coordinates $R_1(z)=e^{i\alpha}z$ and $R_2(z)=2+e^{i\alpha}(z-2)$. Thus
$$R_2(R_1(z))=e^{2i\alpha}z+2(1-e^{i\alpha}).$$
The fixed point is
$$z=\frac{2(1-e^{i\alpha})}{1-e^{2i\alpha}}=\frac{2}{1+e^{i\alpha}}=1-i\tan(\alpha/2).$$`
	},
	{
		id: 'nbhm-2024-q16-one-zero-blaschke',
		year: 2024,
		number: 16,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/blaschke-products',
		title: 'The One-Zero Disc Map',
		blurb_md:
			'A holomorphic self-map of the disc with one zero and unimodular boundary values is a power of a Blaschke factor.',
		icon: 'Bₐ',
		prompt_md: String.raw`Let $D=\{z\in\mathbb C:|z|<1\}$ and let $f:D\to\mathbb C$ be continuous, holomorphic on $D$, with $|f(z)|=1$ for every $z\in\partial D$. Suppose $f$ vanishes at exactly one point $a\in D$, with $a\in(-1,1)$, and $f(1)=1$. Find all such functions $f$.`,
		format: 'short_answer',
		answer: {
			type: 'expression',
			value: '((z-a)/(1-az))^n, n=1,2,3,...',
			accept: [
				'((z-a)/(1-az))^n',
				'((z-a)/(1-az))^n, n=1,2,3,...',
				'((z-a)/(1-az))^n for n=1,2,3,...'
			]
		},
		official_answer_md: String.raw`$f(z)=\left(\frac{z-a}{1-az}\right)^n,\ n=1,2,3,\dots$`,
		explanation_md: String.raw`The only holomorphic self-map of the disc with one zero and unimodular boundary values is a unimodular constant times a power of the Blaschke factor $B_a(z)=(z-a)/(1-az)$. The condition $f(1)=1$ fixes the constant to be $1$, so $f=B_a^n$ for some positive integer $n$.`
	},
	{
		id: 'nbhm-2024-q17-lp-norm-limit',
		year: 2024,
		number: 17,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/lp-spaces',
		title: 'The Rising Lp Norm',
		blurb_md:
			'On a finite measure space, the $L^p$ norms increase to the essential supremum.',
		icon: 'Lᵖ',
		prompt_md: String.raw`Let $f:[0,1]\to\mathbb R$ be continuous. For each $n\in\mathbb N$, consider
$$a_n=\left(\int_0^1|f(x)|^{4n}\,dx\right)^{1/(4n)}.$$
Determine whether $\lim_{n\to\infty}a_n$ exists. If it does not, write "limit does not exist"; if it does, compute the limit.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'sup |f|',
			accept: ['sup |f|', 'sup_{x∈[0,1]} |f(x)|', 'max |f|', 'maximum of |f|']
		},
		official_answer_md: String.raw`$\sup_{x\in[0,1]}|f(x)|$`,
		answer_variants: ['max |f|'],
		explanation_md: String.raw`This is the standard $L^p$-norm limit: for a continuous function on a finite interval,
$$\lim_{p\to\infty}\|f\|_p=\|f\|_\infty=\sup_{x\in[0,1]}|f(x)|.$$
The subsequence $p=4n$ therefore has the same limit.`
	},
	{
		id: 'nbhm-2024-q18-exponential-interval-limit',
		year: 2024,
		number: 18,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/improper-integrals',
		title: 'The Shrinking Exponential Window',
		blurb_md:
			'Substitute $t=xu$. The exponential factor disappears in the limit.',
		icon: '∫',
		prompt_md: String.raw`Define $F:(0,\infty)\to\mathbb R$ by
$$F(x)=\int_x^{2x}e^{-2t}t^{-1}\,dt.$$
Determine whether $\lim_{x\to0^+}F(x)$ exists. If it does not, write "limit does not exist"; if it does, compute the limit.`,
		format: 'short_answer',
		answer: { type: 'text', value: 'ln 2', accept: ['ln 2', 'log 2', 'ln(2)', 'loge 2'] },
		official_answer_md: String.raw`$\ln 2$`,
		answer_variants: ['log 2'],
		explanation_md: String.raw`Put $t=xu$. Then
$$F(x)=\int_1^2\frac{e^{-2xu}}u\,du\to\int_1^2\frac{du}u=\ln2$$
as $x\to0^+$, by dominated convergence.`
	},
	{
		id: 'nbhm-2024-q19-scaled-permutation-chain',
		year: 2024,
		number: 19,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/permutations',
		title: 'The Scaled Permutation Chain',
		blurb_md:
			'Build the permutation from left to right, keeping only the used values and the last scaled bound.',
		icon: '8!',
		prompt_md: String.raw`Find the number of permutations $a_1,a_2,\dots,a_8$ of $1,2,\dots,8$ satisfying
$$a_1\le2a_2\le3a_3\le\cdots\le8a_8.$$
Give an explicit positive integer.`,
		format: 'short_answer',
		answer: { type: 'number', value: 34, accept: ['34', 'thirty-four'] },
		official_answer_md: '34',
		explanation_md: String.raw`A left-to-right dynamic program over the set of used values and the current scaled bound counts the valid completions. At each position $i$, the next unused value $a_i$ must satisfy $i a_i\ge(i-1)a_{i-1}$; the total number of full paths is $34$.`
	},
	{
		id: 'nbhm-2024-q20-reciprocal-max-determinant',
		year: 2024,
		number: 20,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/determinants',
		title: 'The Reciprocal Maximum Matrix',
		blurb_md:
			'Subtract consecutive rows and columns to expose a triangular recurrence.',
		icon: 'det',
		prompt_md: String.raw`Let $A$ be the $n\times n$ matrix whose entry in the $i$-th row and $j$-th column is $1/\max(i,j)$. Find $\det A$.`,
		format: 'short_answer',
		answer: {
			type: 'expression',
			value: '1/(n!)^2',
			accept: ['1/(n!)^2', '1/(n!)^2', '1/(n!²)', '(1/n!)^2']
		},
		official_answer_md: String.raw`$1/(n!)^2$`,
		explanation_md: String.raw`Row and column elimination gives the recurrence
$$\det A_n=\frac{\det A_{n-1}}{n^2},$$
with $\det A_1=1$. Hence $\det A_n=1/(n!)^2$.`
	},
	{
		id: 'nbhm-2024-q21-luck-rearrangements',
		year: 2024,
		number: 21,
		part: 'Part M',
		section: 'Section 2',
		kit: 'combinatorics',
		topic: 'combinatorics/derangements',
		title: 'The LUCK Shuffle',
		blurb_md:
			'There are $24$ arrangements. Count the derangements and the arrangements fixing one letter.',
		icon: 'LUCK',
		prompt_md: String.raw`The letters of the word LUCK are rearranged arbitrarily, and one rearrangement is chosen uniformly at random. Then:
(a) The probability that none of L, U, C, K is in its original position is less than $1/2$.
(b) The probability that L is in its original position is $1/4$.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`The probability of a derangement is less than $1/2$.`
			},
			{
				id: 'b',
				text_md: String.raw`The probability that L stays fixed is $1/4$.`
			}
		],
		answer: { type: 'boolean_pair', value: [true, true] },
		official_answer_md: '(a) True; (b) True',
		answer_variants: ['True, True', 'T, T'],
		explanation_md: String.raw`There are $4!=24$ arrangements. The number of derangements is $!4=9$, so the probability is $9/24=3/8<1/2$. Fixing L leaves $3!=6$ arrangements, giving probability $6/24=1/4$.`
	},
	{
		id: 'nbhm-2024-q22-sum-and-intersection-of-sets',
		year: 2024,
		number: 22,
		part: 'Part M',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'real-analysis/topology-of-r',
		title: 'The Sum and the Dense Intersection',
		blurb_md:
			'Closed sets can have a dense non-closed sum. A dense set meets every non-empty open set.',
		icon: 'A+B',
		prompt_md: String.raw`Let $\mathbb R$ have its standard metric, and let $A,B$ be non-empty subsets of $\mathbb R$. Then:
(a) If $A$ and $B$ are closed in $\mathbb R$, then $A+B=\{a+b:a\in A,\ b\in B\}$ is also closed.
(b) If $A$ and $B$ are dense in $\mathbb R$, and $B$ is also open, then $A\cap B$ is dense.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`The sum of two non-empty closed sets is closed.`
			},
			{
				id: 'b',
				text_md: String.raw`If $A$ and the open set $B$ are dense, then $A\cap B$ is dense.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, true] },
		official_answer_md: '(a) False; (b) True',
		answer_variants: ['False, True', 'F, T'],
		explanation_md: String.raw`For (a), $A=\mathbb Z$ and $B=\sqrt2\,\mathbb Z$ are closed, but $A+B$ is dense and not closed. For (b), every non-empty open interval meets the open dense set $B$, and then it meets the dense set $A$; hence $A\cap B$ is dense.`
	},
	{
		id: 'nbhm-2024-q23-trace-on-invariant-subspaces',
		year: 2024,
		number: 23,
		part: 'Part M',
		section: 'Section 2',
		kit: 'linear',
		topic: 'linear-algebra/trace',
		title: 'The Vanishing Invariant Trace',
		blurb_md:
			'Over $\mathbb C$, inspect the trace on each generalized eigenspace. Over $\mathbb R$, a rotation can hide from one-dimensional subspaces.',
		icon: 'tr',
		prompt_md: String.raw`Let $V$ be a finite-dimensional vector space over a field $F$, and let $T:V\to V$ be linear. Then:
(a) If $F=\mathbb R$ and $\operatorname{Trace}(T|_W)=0$ for every $T$-invariant subspace $W\subseteq V$, then $T$ is nilpotent.
(b) If $F=\mathbb C$ and $\operatorname{Trace}(T|_W)=0$ for every $T$-invariant subspace $W\subseteq V$, then $T$ is nilpotent.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`Over $\mathbb R$, the vanishing trace condition forces nilpotence.`
			},
			{
				id: 'b',
				text_md: String.raw`Over $\mathbb C$, the vanishing trace condition forces nilpotence.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, true] },
		official_answer_md: '(a) False; (b) True',
		answer_variants: ['False, True', 'F, T'],
		explanation_md: String.raw`Over $\mathbb R$, a $90^\circ$ rotation has trace $0$ and only the invariant subspaces $\{0\}$ and $V$, but it is not nilpotent. Over $\mathbb C$, apply the condition to each generalized eigenspace: its trace is the eigenvalue times its dimension, so every eigenvalue is $0$, and $T$ is nilpotent.`
	},
	{
		id: 'nbhm-2024-q24-symmetric-bilinear-forms',
		year: 2024,
		number: 24,
		part: 'Part M',
		section: 'Section 2',
		kit: 'linear',
		topic: 'linear-algebra/inner-products',
		title: 'The Symmetric Form Test',
		blurb_md:
			'An inner product must be positive definite. Symmetry and invertibility alone do not give positivity.',
		icon: 'vᵀA',
		prompt_md: String.raw`Consider the relation between inner products on $\mathbb R^n$, $n\ge2$, and real symmetric matrices. Then:
(a) There exists a symmetric non-invertible $n\times n$ matrix $A$ such that $v^TAw$ is an inner product.
(b) There exists a symmetric invertible $n\times n$ matrix $A$ such that $v^TAw$ is not an inner product.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`A symmetric non-invertible $A$ can define an inner product.`
			},
			{
				id: 'b',
				text_md: String.raw`A symmetric invertible $A$ can fail to define an inner product.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, true] },
		official_answer_md: '(a) False; (b) True',
		answer_variants: ['False, True', 'F, T'],
		explanation_md: String.raw`An inner product is positive definite, so its matrix is invertible; hence (a) is false. For (b), $A=\operatorname{diag}(1,-1)$ is symmetric and invertible, but $v^TAv$ is not positive definite.`
	},
	{
		id: 'nbhm-2024-q25-continuity-from-one-point',
		year: 2024,
		number: 25,
		part: 'Part M',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'real-analysis/continuity',
		title: 'The Halving Invariance',
		blurb_md:
			'Iterating $x\mapsto x/2+1$ drives every point to the fixed point $2$.',
		icon: 'x/2',
		prompt_md: String.raw`Let $f:(0,\infty)\to\mathbb R$ satisfy
$$f(x)=f\left(\frac x2+1\right)\qquad\text{for all }x\in(0,\infty).$$
Then:
(a) There exists a point $p\in(0,\infty)$ such that if $f$ is continuous at $p$, then $f$ is continuous.
(b) $f$ is necessarily continuous.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`Continuity at one suitable point forces continuity everywhere.`
			},
			{
				id: 'b',
				text_md: String.raw`Every such $f$ is continuous.`
			}
		],
		answer: { type: 'boolean_pair', value: [true, false] },
		official_answer_md: '(a) True; (b) False',
		answer_variants: ['True, False', 'T, F'],
		explanation_md: String.raw`The map $T(x)=x/2+1$ has fixed point $2$, and $T^n(x)\to2$. If $f$ is continuous at $2$, then $f(x)=f(T^n x)\to f(2)$, so $f$ is constant and hence continuous. Without continuity at $2$, arbitrary values on the orbits give discontinuous examples.`
	},
	{
		id: 'nbhm-2024-q26-cube-root-close-to-integer',
		year: 2024,
		number: 26,
		part: 'Part D',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'number-theory/approximation',
		title: 'The Close Cube Root',
		blurb_md:
			'The first integer cube above $n^3$ is only about $3n^2$ away. Compare its cube-root gap with $1/2024$.',
		icon: '∛m',
		prompt_md: String.raw`Let $m$ be the smallest positive integer such that
$$m^{1/3}=n+\ell,$$
where $n$ is a positive integer and $0<\ell<1/2024$. What is the value of $n$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 26, accept: ['26', 'twenty-six'] },
		official_answer_md: '26',
		explanation_md: String.raw`The closest cube above $n^3$ is $(n^3+1)$, and
$$\sqrt[3]{n^3+1}-n\sim\frac1{3n^2}.$$
We need $3n^2>2024$, so $n^2>674.66$, hence $n\ge26$. For $n=26$, the gap is below $1/2024$, while for $n=25$ it is above.`
	},
	{
		id: 'nbhm-2024-q27-t-dependent-ode',
		year: 2024,
		number: 27,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'differential-equations/linear-systems',
		title: 'The T-Dependent Rotation',
		blurb_md:
			'Add and subtract the two coordinates. The system decouples into two scalar equations.',
		icon: 'A(t)',
		prompt_md: String.raw`Let
$$A(t)=\begin{pmatrix}0&t\\t&0\end{pmatrix}.$$
Consider the ODE $x'=A(t)x$ with
$$x(0)=\begin{pmatrix}1\\0\end{pmatrix}.$$
Find
$$\lim_{t\to\infty}\sqrt{x_1^2(t)+x_2^2(t)}.$$`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'infinity',
			accept: ['infinity', '∞', 'inf', 'does not exist (diverges to infinity)']
		},
		official_answer_md: String.raw`$\infty$`,
		explanation_md: String.raw`Adding and subtracting the equations gives
$$(x_1+x_2)'=t(x_1+x_2),\qquad(x_1-x_2)'=-t(x_1-x_2).$$
With $x(0)=(1,0)$,
$$x_1(t)=\cosh(t^2/2),\qquad x_2(t)=\sinh(t^2/2),$$
so the norm grows without bound.`
	},
	{
		id: 'nbhm-2024-q28-weighted-volterra-norm',
		year: 2024,
		number: 28,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'functional-analysis/operator-norms',
		title: 'The Weighted Volterra Norm',
		blurb_md:
			'Factor out the weight $e^{ax}$ and integrate the remaining exponential kernel.',
		icon: '‖S‖',
		prompt_md: String.raw`For $a\ge0$, let $X_a$ be the space of all continuous $f:[0,\infty)\to\mathbb R$ satisfying
$$\|f\|_a=\sup_{x\ge0}e^{ax}|f(x)|<\infty.$$
Let $0\le a<b$, and define $S:X_a\to X_a$ by
$$Sf(x)=\int_0^x e^{-b(x-y)}f(y)\,dy.$$
What is the operator norm of $S$?`,
		format: 'short_answer',
		answer: { type: 'expression', value: '1/(b-a)', accept: ['1/(b-a)', '1/(b - a)'] },
		official_answer_md: String.raw`$(b-a)^{-1}$`,
		explanation_md: String.raw`For $\|f\|_a\le1$,
$$e^{ax}|Sf(x)|\le\int_0^x e^{-(b-a)(x-y)}e^{ay}|f(y)|\,dy\le\int_0^x e^{-(b-a)(x-y)}\,dy\le\frac1{b-a}.$$
The bound is approached by functions concentrated near $y=0$, so the norm is $1/(b-a)$.`
	},
	{
		id: 'nbhm-2024-q29-closure-of-nonconvergence',
		year: 2024,
		number: 29,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'functional-analysis/banach-spaces',
		title: 'The Dense Nonconvergence Set',
		blurb_md:
			'The problem asks for the closure of the exceptional set, not the set itself.',
		icon: 'Ā',
		prompt_md: String.raw`Let $X$ be a Banach space and $T_n:X\to X$ a sequence of bounded linear operators. Consider
$$A=\{x\in X:T_n(x)\text{ does not converge to }0\}.$$
If $A$ is known to be non-empty, find $\overline A$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'X',
			accept: ['X', 'the whole space', 'all of X', 'closure is X']
		},
		official_answer_md: String.raw`$X$`,
		explanation_md: String.raw`The set $A$ is dense in $X$: the Banach–Steinhaus theorem makes the set where a sequence of bounded operators fails to converge to $0$ either empty or dense. Since $A\ne\varnothing$, its closure is all of $X$.`
	},
	{
		id: 'nbhm-2024-q30-bounded-sector-holomorphic',
		year: 2024,
		number: 30,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/entire-functions',
		title: 'The Bounded Sector Function',
		blurb_md:
			'Use Phragmén–Lindelöf on the complementary right sector, then Liouville on the whole plane.',
		icon: '∠',
		prompt_md: String.raw`Let $f:\mathbb C\to\mathbb C$ be holomorphic. Assume $f$ is bounded on
$$S=\{re^{i\theta}:r>0,\ \pi/4\le\theta\le7\pi/4\}\cup\{0\},$$
and that $\operatorname{Re}(f(z))>0$ for every $z\in\mathbb C\setminus S$. What more can you say about $f$? Give the most specific answer possible.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'f is constant c with Re(c)>0',
			accept: [
				'f is constant c with Re(c)>0',
				'f is a constant with positive real part',
				'f is constant',
				'constant c with Re(c)>0'
			]
		},
		official_answer_md: String.raw`$f$ is a constant $c$ with $\operatorname{Re}(c)>0$`,
		answer_variants: ['f is constant'],
		explanation_md: String.raw`On the complementary sector $\mathbb C\setminus S$, the function $f$ maps into the right half-plane and is bounded on the two boundary rays. Phragmén–Lindelöf then bounds $f$ on that sector as well. Thus $f$ is bounded and entire, so Liouville's theorem makes it constant; the positivity of the real part gives $\operatorname{Re}(c)>0$.`
	},
	{
		id: 'nbhm-2024-q31-circle-local-homeomorphism',
		year: 2024,
		number: 31,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'topology/covering-maps',
		title: 'The Interval Winding Map',
		blurb_md:
			'The interval must be longer than one full turn to be surjective, but a bounded interval is not the universal cover.',
		icon: 'S¹',
		prompt_md: String.raw`Let $a$ be a positive real number. Consider $f:(0,a)\to S^1$ defined by $f(t)=e^{2\pi it}$. Identify all values of $a$ for which $f$ is a surjective local homeomorphism but not a covering map.`,
		format: 'short_answer',
		answer: {
			type: 'set',
			value: String.raw`(1,\infty)`,
			accept: ['(1,∞)', 'a > 1', 'a>1', '(1, infinity)']
		},
		official_answer_md: String.raw`$a>1$`,
		answer_variants: ['(1,∞)'],
		explanation_md: String.raw`The map is always a local homeomorphism. It is surjective exactly when the interval has length greater than $1$, so $a>1$. It is not a covering map: a covering of $S^1$ by an interval would have to be the universal cover $\mathbb R$, not a bounded interval.`
	},
	{
		id: 'nbhm-2024-q32-l2-inside-l1',
		year: 2024,
		number: 32,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'functional-analysis/sequence-spaces',
		title: 'The l2 Inside l1 Question',
		blurb_md:
			'An infinite-dimensional reflexive space cannot sit as a closed subspace of $\\ell^1$.',
		icon: 'ℓ²',
		prompt_md: String.raw`Let $A$ be a non-empty subset of $\mathbb N$. For $1\le p<\infty$, let $\ell^p(A)$ be the Banach space of all $(x_j)_{j\in A}$ with $\sum_{j\in A}|x_j|^p<\infty$. Assume that $\ell^2(A)$ is isomorphic as a Banach space to a closed subspace of $\ell^1(A)$. What can you say about $A$? Give the most specific answer possible.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'A is finite',
			accept: ['A is finite', 'A finite', 'finite set', 'A is a finite set']
		},
		official_answer_md: String.raw`$A$ is finite`,
		explanation_md: String.raw`If $A$ were infinite, $\ell^2(A)$ would be an infinite-dimensional reflexive space sitting as a closed subspace of $\ell^1(A)$. But $\ell^1(A)$ has no infinite-dimensional reflexive closed subspace. Hence $A$ must be finite.`
	},
	{
		id: 'nbhm-2024-q33-matrix-square-scalar-orders',
		year: 2024,
		number: 33,
		part: 'Part D',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'algebra/finite-fields',
		title: 'The Square-Scalar Orders',
		blurb_md:
			'The minimal polynomial divides $x^2-a$. Split into the square and non-square cases in $\\mathbb F_{13}$.',
		icon: 'M²',
		prompt_md: String.raw`Let $\mathbb F_{13}$ be the field with $13$ elements. What are all possible orders of invertible $2\times2$ matrices $M$ with entries in $\mathbb F_{13}$ satisfying $M^2=aI$ for some non-zero $a\in\mathbb F_{13}$?`,
		format: 'short_answer',
		answer: {
			type: 'set',
			value: String.raw`\{1,2,3,4,6,8,12,24\}`,
			accept: ['{1,2,3,4,6,8,12,24}', '1,2,3,4,6,8,12,24', '1, 2, 3, 4, 6, 8, 12, 24']
		},
		official_answer_md: String.raw`$1,2,3,4,6,8,12,24$`,
		explanation_md: String.raw`If $a$ is a square in $\mathbb F_{13}$, $M$ is diagonalisable with eigenvalues $\pm\sqrt a$, so its order divides $12$. If $a$ is a non-square, the eigenvalues lie in $\mathbb F_{169}$ and the order divides $24$. Checking the possible scalar multipliers gives exactly the listed orders.`
	},
	{
		id: 'nbhm-2024-q34-order-2024-in-qz',
		year: 2024,
		number: 34,
		part: 'Part D',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'group-theory/quotient-groups',
		title: 'The Order 2024 Elements',
		blurb_md:
			'Elements of order dividing $n$ in $\\mathbb Q/\\mathbb Z$ form a cyclic group of order $n$.',
		icon: 'ℚ/ℤ',
		prompt_md: String.raw`Let $G=\mathbb Q/\mathbb Z$ be the quotient group under addition. How many elements of $G$ have order $2024$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 880, accept: ['880', 'φ(2024)', 'phi(2024)'] },
		official_answer_md: String.raw`$880=\varphi(2024)$`,
		explanation_md: String.raw`The elements of order dividing $2024$ form the cyclic subgroup generated by $1/2024$, of order $2024$. The elements of exact order $2024$ are its generators, and their number is $\varphi(2024)=880$.`
	},
	{
		id: 'nbhm-2024-q35-layer-cake-integral',
		year: 2024,
		number: 35,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/layer-cake',
		title: 'The Layer-Cake Integral',
		blurb_md:
			'Integrate the superlevel measure against $p y^{p-1}$. This is the layer-cake formula.',
		icon: 'Σf',
		prompt_md: String.raw`Let $f:(0,1)\to[0,\infty)$ be continuous. For $y>0$, let $\Sigma_f(y)$ be the sum of the lengths of the disjoint intervals whose union is $\{x\in(0,1):f(x)>y\}$. Let $1\le p<\infty$. Express
$$\int_0^1 f(x)^p\,dx$$
in terms of $p$ and $\Sigma_f$, with the only involvement of $f$ occurring through $\Sigma_f$.`,
		format: 'short_answer',
		answer: {
			type: 'expression',
			value: 'p∫_0^∞ y^{p-1} Σ_f(y) dy',
			accept: [
				'p∫_0^∞ y^{p-1} Σ_f(y) dy',
				'p∫_0^∞ y^{p-1} Σf(y) dy',
				'p * integral_0^infinity y^(p-1) Sigma_f(y) dy'
			]
		},
		official_answer_md: String.raw`$\displaystyle p\int_0^\infty y^{p-1}\Sigma_f(y)\,dy$`,
		explanation_md: String.raw`The layer-cake formula gives
$$\int_0^1 f(x)^p\,dx=\int_0^\infty p y^{p-1}\,\bigl|\{x:f(x)>y\}\bigr|\,dy
=p\int_0^\infty y^{p-1}\Sigma_f(y)\,dy.$$`
	},
	{
		id: 'nbhm-2024-q36-random-vector-kernel',
		year: 2024,
		number: 36,
		part: 'Part D',
		section: 'Section 2',
		kit: 'linear',
		topic: 'linear-algebra/probability',
		title: 'The Random Kernel Probability',
		blurb_md:
			'A coordinate projection has a two-dimensional kernel, giving probability $1/2$; a rank-one projection attains it.',
		icon: 'DX=0',
		prompt_md: String.raw`Let $X$ be a random vector chosen uniformly from $\{0,1\}^3$. Let $D\in\mathbb R^{3\times3}$ be a non-zero matrix, and let $P(A)$ denote the probability of an event $A$. Then:
(a) The supremum of $P(DX=0)$ as $D$ varies is $1/2$.
(b) The supremum of $P(DX=0)$ is not attained for any non-zero matrix $D$.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`The supremum of $P(DX=0)$ is $1/2$.`
			},
			{
				id: 'b',
				text_md: String.raw`The supremum is never attained by a non-zero $D$.`
			}
		],
		answer: { type: 'boolean_pair', value: [true, false] },
		official_answer_md: '(a) True; (b) False',
		answer_variants: ['True, False', 'T, F'],
		explanation_md: String.raw`Take $D=\operatorname{diag}(0,0,1)$. Then $DX=0$ exactly when the third coordinate of $X$ is $0$, which has probability $1/2$. A larger probability would put more than four cube vertices in a plane, which is impossible; the supremum is therefore $1/2$, and this $D$ attains it. So (a) is true and (b) is false.`
	},
	{
		id: 'nbhm-2024-q37-holomorphic-log-image',
		year: 2024,
		number: 37,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/holomorphic-functions',
		title: 'The Holomorphic Logarithm',
		blurb_md:
			'A holomorphic logarithm is unique only up to $2\pi i k$. Its exponential image need not be simply connected.',
		icon: 'eᵍ',
		prompt_md: String.raw`Let $f$ be a non-constant holomorphic function on the disc $D=\{z\in\mathbb C:|z|<1\}$. Suppose there exists a holomorphic function $g$ on $D$ such that $f=e^g$ on $D$. Then:
(a) There is a unique $g$ for which the equation is true.
(b) For any such $f$, the image $f(D)$ is necessarily simply connected.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`The logarithm $g$ is unique.`
			},
			{
				id: 'b',
				text_md: String.raw`The image $f(D)$ must be simply connected.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, false] },
		official_answer_md: '(a) False; (b) False',
		answer_variants: ['False, False', 'F, F'],
		explanation_md: String.raw`If $g$ is one logarithm, then $g+2\pi i k$ is another for every integer $k$, so (a) is false. For (b), take $g(z)=1/(1-z)$; then $f=e^g$ is holomorphic on $D$, but $f(D)$ is the exterior of the closed disc of radius $e^{1/2}$, which is not simply connected.`
	},
	{
		id: 'nbhm-2024-q38-l1-l2-continuity',
		year: 2024,
		number: 38,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'real-analysis/integrability',
		title: 'The L1 and L2 Tail',
		blurb_md:
			'Neither integrability condition implies the other on an unbounded interval.',
		icon: '∫f²',
		prompt_md: String.raw`Let $f:[0,\infty)\to[0,\infty)$ be a continuous function. Then:
(a) If $\int_0^\infty f(x)\,dx<\infty$, then $\int_0^\infty f(x)^2\,dx<\infty$.
(b) If $\int_0^\infty f(x)^2\,dx<\infty$, then $\int_0^\infty f(x)\,dx<\infty$.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`$f\in L^1$ implies $f\in L^2$.`
			},
			{
				id: 'b',
				text_md: String.raw`$f\in L^2$ implies $f\in L^1$.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, false] },
		official_answer_md: '(a) False; (b) False',
		answer_variants: ['False, False', 'F, F'],
		explanation_md: String.raw`For (a), tall narrow triangular spikes of height $n$ and width $n^{-3}$ make $\sum n^{-2}$ converge while $\sum n^{-1}$ diverges. For (b), $f(x)=1/(x+1)$ has square-integrable tail but is not integrable on $[0,\infty)$.`
	},
	{
		id: 'nbhm-2024-q39-matrix-subspace-topology',
		year: 2024,
		number: 39,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis-geometry',
		topic: 'topology/connectedness',
		title: 'The Matrix Subspace Components',
		blurb_md:
			'Upper triangular matrices form a linear subspace. Orthogonal matrices split by determinant.',
		icon: 'O(2)',
		prompt_md: String.raw`Let $M(2,\mathbb R)$ be the set of all $2\times2$ matrices with real entries, identified with $\mathbb R^4$ and given the natural topology. Then:
(a) The set of all upper triangular matrices, viewed as a subspace of $M(2,\mathbb R)$, is connected.
(b) The set of all orthogonal matrices, viewed as a subspace of $M(2,\mathbb R)$, is connected.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`The upper triangular matrices form a connected subspace.`
			},
			{
				id: 'b',
				text_md: String.raw`The orthogonal matrices form a connected subspace.`
			}
		],
		answer: { type: 'boolean_pair', value: [true, false] },
		official_answer_md: '(a) True; (b) False',
		answer_variants: ['True, False', 'T, F'],
		explanation_md: String.raw`Upper triangular $2\times2$ matrices form a three-dimensional linear subspace, hence are connected. The orthogonal group $O(2)$ has two components, distinguished by determinant $+1$ and $-1$, so it is disconnected.`
	},
	{
		id: 'nbhm-2024-q40-fundamental-group-functor',
		year: 2024,
		number: 40,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis-geometry',
		topic: 'topology/fundamental-group',
		title: 'The Fundamental Group Functor',
		blurb_md:
			'Injectivity or surjectivity of a continuous map does not pass to the induced map on fundamental groups.',
		icon: 'π₁',
		prompt_md: String.raw`Let $f:X\to Y$ be a continuous function between two topological spaces, let $x_0\in X$, and let $f_*:\pi_1(X,x_0)\to\pi_1(Y,f(x_0))$ be the induced homomorphism between fundamental groups. Then:
(a) If $f$ is injective, then $f_*$ is always injective.
(b) If $f$ is surjective, then $f_*$ is always surjective.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`Injectivity of $f$ forces injectivity of $f_*$.`
			},
			{
				id: 'b',
				text_md: String.raw`Surjectivity of $f$ forces surjectivity of $f_*$.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, false] },
		official_answer_md: '(a) False; (b) False',
		answer_variants: ['False, False', 'F, F'],
		explanation_md: String.raw`The inclusion $S^1\hookrightarrow\mathbb R^2$ is injective, but $\pi_1(S^1)=\mathbb Z$ while $\pi_1(\mathbb R^2)=0$, so (a) fails. The exponential map $\mathbb R\to S^1$ is surjective, but $\pi_1(\mathbb R)=0$ and $\pi_1(S^1)=\mathbb Z$, so (b) fails.`
	}
];
