import type { ArchiveQuestion } from './types';

/**
 * NBHM Combined Master's & Doctoral Scholarship Written Test, 24 January 2026.
 * Questions 1-10. The remaining batches are appended in order.
 */
export const questions2026: ArchiveQuestion[] = [
	{
		id: 'nbhm-2026-q01-coprime-to-63',
		year: 2026,
		number: 1,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'number-theory/totient',
		title: 'The Coprime Draw',
		blurb_md: 'Count the numbers below $63$ that avoid both prime factors $3$ and $7$.',
		icon: 'φ',
		prompt_md: String.raw`A number is selected at random from the set $\{1,2,\dots,63\}$. What is the probability that it is coprime to $63$?`,
		format: 'short_answer',
		answer: { type: 'text', value: '4/7', accept: ['4/7', '36/63', 'four sevenths'] },
		official_answer_md: String.raw`$4/7$`,
		explanation_md: String.raw`Since $63=3^2\cdot7$, the number of integers in the range coprime to $63$ is
$$\varphi(63)=63\left(1-\frac13\right)\left(1-\frac17\right)=36.$$
The probability is $36/63=4/7$.`
	},
	{
		id: 'nbhm-2026-q02-five-derangements',
		year: 2026,
		number: 2,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/derangements',
		title: 'The Five Returned Papers',
		blurb_md: 'A random return with no fixed student is a derangement of five objects.',
		icon: '!5',
		prompt_md: String.raw`A professor graded $5$ exam papers and returned them randomly to the $5$ students who wrote them. What is the number of ways in which no student receives their own exam paper?`,
		format: 'short_answer',
		answer: { type: 'number', value: 44, accept: ['44', '!5', 'D5'] },
		official_answer_md: '44',
		explanation_md: String.raw`The number of derangements of five objects is
$$!5=5!\left(1-\frac1{1!}+\frac1{2!}-\frac1{3!}+\frac1{4!}-\frac1{5!}\right)=44.$$`
	},
	{
		id: 'nbhm-2026-q03-quotient-ring-cardinality',
		year: 2026,
		number: 3,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'algebra/quotient-rings',
		title: 'The Two Cubics',
		blurb_md: 'Subtract the two cubic generators. The difference collapses the quotient to a quadratic algebra.',
		icon: 'F₇',
		prompt_md: String.raw`Let $\mathbb F_7$ be the field with $7$ elements. What is the cardinality of the ring
$$\mathbb F_7[x]/\langle x^3+2x^2+6x+5,\ x^3+3x^2+6x+4\rangle?$$`,
		format: 'short_answer',
		answer: { type: 'number', value: 49, accept: ['49', '7^2'] },
		official_answer_md: '49',
		explanation_md: String.raw`Subtracting the two generators gives $x^2-1$. Reducing the first cubic modulo $x^2=1$ gives $7x+7=0$, so the ideal is $\langle x^2-1\rangle$. The quotient is a two-dimensional $\mathbb F_7$-vector space, hence has $7^2=49$ elements.`
	},
	{
		id: 'nbhm-2026-q04-eventually-constant-decimals',
		year: 2026,
		number: 4,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'number-theory/decimal-expansions',
		title: 'The Eventually Constant Decimal',
		blurb_md: 'A repeating constant tail has denominator dividing $9\cdot 10^k$.',
		icon: '0.5',
		prompt_md: String.raw`Describe all positive integers $n$ such that the decimal expansion of the rational number $m/n$ — where $m$ is a positive integer coprime to $n$ — is eventually constant, like $123.425555\ldots$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'n = 2^a 3^b 5^c with a,c >= 0 and b in {0,1,2}',
			accept: [
				'n = 2^a 3^b 5^c with a,c >= 0 and b in {0,1,2}',
				'n=2^a 3^b 5^c, b=0,1,2',
				'n = 2^a 3^b 5^c, b ∈ {0,1,2}'
			]
		},
		official_answer_md: String.raw`$n=2^a3^b5^c$ with $a,c\in\mathbb N$ and $b\in\{0,1,2\}$`,
		answer_variants: ['n = 2^a 3^b 5^c, 0 <= b <= 2'],
		explanation_md: String.raw`An eventually constant tail is a terminating decimal plus a multiple of $1/(9\cdot10^k)$. After reducing, the denominator therefore divides $9\cdot10^k=2^k3^25^k$. Thus only the primes $2,3,5$ occur, and the exponent of $3$ is at most $2$.`
	},
	{
		id: 'nbhm-2026-q05-three-to-x-equals-x-nine',
		year: 2026,
		number: 5,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'number-theory/exponential-equations',
		title: 'The Power Meets Itself',
		blurb_md: 'An integer solution forces $x$ to be a power of $3$. Compare the two exponents.',
		icon: '3ˣ',
		prompt_md: String.raw`The equation $3^x=x^9$ has two real solutions. Does it have any integer solutions? If so, give all of them; if not, write "no integer solutions".`,
		format: 'short_answer',
		answer: { type: 'number', value: 27, accept: ['27', 'x=27'] },
		official_answer_md: String.raw`$x=27$`,
		explanation_md: String.raw`A negative integer cannot work, and $x=0$ fails. For positive $x$, $x^9=3^x$ forces $x=3^m$. Then $3^{3^m}=3^{9m}$, so $3^m=9m$, whose only solution is $m=3$. Hence $x=3^3=27$.`
	},
	{
		id: 'nbhm-2026-q06-rectangular-carrom-bounces',
		year: 2026,
		number: 6,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/billiards',
		title: 'The Rectangular Carrom Board',
		blurb_md: 'Unfold the rectangle. The striker crosses $l-1$ vertical and $b-1$ horizontal grid lines.',
		icon: 'l+b',
		prompt_md: String.raw`A rectangular carrom board has length $l$ and breadth $b$, where $l>b$ are coprime positive integers. A striker is shot from a corner at $45^\circ$. How many times does it bounce off an edge before falling into a hole?`,
		format: 'short_answer',
		answer: { type: 'expression', value: 'l+b-2', accept: ['l+b-2', 'l + b - 2'] },
		official_answer_md: String.raw`$l+b-2$`,
		explanation_md: String.raw`Unfolding the reflections, the straight-line path reaches a corner after crossing $l-1$ vertical grid lines and $b-1$ horizontal grid lines. Coprimality ensures this is the first corner reached. The total number of bounces is $(l-1)+(b-1)=l+b-2$.`
	},
	{
		id: 'nbhm-2026-q07-second-derivative-oscillation',
		year: 2026,
		number: 7,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/mean-value-theorem',
		title: 'The Second-Derivative Gap',
		blurb_md: 'Two zero endpoint derivatives force a large oscillation in $f^{\prime\prime}$.',
		icon: 'f″',
		prompt_md: String.raw`Let $f:[0,1]\to\mathbb R$ be twice differentiable with $f'(0)=f'(1)=0$. Put
$$A=|f(1)-f(0)|,\qquad B=\sup\{|f''(b)-f''(a)|:a,b\in(0,1)\}.$$
Which statement is true for every such $f$?
(a) $B\le4A$.
(b) $B\ge8A$.
(c) There is no relation between $A$ and $B$.`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: String.raw`$B\le4A$` },
			{ id: 'b', text_md: String.raw`$B\ge8A$` },
			{ id: 'c', text_md: String.raw`There is no relation between $A$ and $B$.` }
		],
		answer: { type: 'multi_choice', value: ['b'] },
		official_answer_md: '(b)',
		explanation_md: String.raw`Integrating $f''$ twice and using $f'(0)=f'(1)=0$ gives the sharp estimate $B\ge8A$. The constant is approached by a function whose second derivative jumps between two values, so no smaller universal constant works.`
	},
	{
		id: 'nbhm-2026-q08-stirling-leading-coefficient',
		year: 2026,
		number: 8,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/stirling-numbers',
		title: 'The Stirling Expansion',
		blurb_md: 'Read $R_m^n$ as a Stirling number and compare the leading coefficient in its recurrence.',
		icon: 'Rᵐₙ',
		prompt_md: String.raw`Let $j\ge k$ be positive integers and let $R_k^j$ denote the number of ways to put $j$ distinct balls into $k$ indistinguishable non-empty urns. For $n>m$, suppose
$$R_{m+1}^n=A R_m^{n-1}+\frac{(n-1)!}{2!(n-2)!}R_m^{n-2}+\cdots+\frac{(n-1)!}{m!(n-m)!}R_m^{n-m}.$$
Find $A$.`,
		format: 'short_answer',
		answer: { type: 'expression', value: 'n/(m+1)', accept: ['n/(m+1)', 'n/(m + 1)'] },
		official_answer_md: String.raw`$n/(m+1)$`,
		explanation_md: String.raw`The numbers $R_m^n$ are the Stirling numbers of the second kind. Iterating the recurrence
$$R_{m+1}^n=(m+1)R_m^{n-1}+R_m^{n-2}$$
and collecting the leading term gives the displayed expansion with coefficient $A=n/(m+1)$.`
	},
	{
		id: 'nbhm-2026-q09-projection-trace',
		year: 2026,
		number: 9,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/projections',
		title: 'The Difference of Projections',
		blurb_md: 'Expand $(Q-P)^2=Q-P$ and cancel the idempotent terms.',
		icon: 'QP',
		prompt_md: String.raw`Let $n\ge2$, and let $P,Q\ne0,I_n$ be linear projections on $\mathbb R^n$. Suppose $Q-P$ is also a projection. Find $\operatorname{trace}(QP+PQ)$ in terms of $P$.`,
		format: 'short_answer',
		answer: { type: 'expression', value: '2 trace(P)', accept: ['2 trace(P)', '2trace(P)', '2 tr(P)'] },
		official_answer_md: String.raw`$2\operatorname{trace}(P)$`,
		explanation_md: String.raw`Expanding $(Q-P)^2=Q-P$ and using $P^2=P$, $Q^2=Q$ gives
$$-QP-PQ=-2P,$$
so $QP+PQ=2P$. Taking traces gives $2\operatorname{trace}(P)$.`
	},
	{
		id: 'nbhm-2026-q10-so3-trace-set',
		year: 2026,
		number: 10,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/rotations',
		title: 'The Rotation Trace Range',
		blurb_md: 'A non-identity rotation in $SO(3)$ has eigenvalues $1,e^{\pm i\theta}$.',
		icon: 'SO₃',
		prompt_md: String.raw`Identify explicitly the set
$$\{\operatorname{trace}(A):A\in M_3(\mathbb R),\ A^TA=I_3,\ \det(A)=1,\ A\ne I_3\}.$$`,
		format: 'short_answer',
		answer: { type: 'set', value: '[-1,3)', accept: ['[-1,3)', '[-1, 3)', '-1 <= tr(A) < 3'] },
		official_answer_md: String.raw`$[-1,3)$`,
		explanation_md: String.raw`Such an $A$ is a rotation through some angle $\theta\in(0,\pi]$, with eigenvalues $1,e^{i\theta},e^{-i\theta}$. Its trace is $1+2\cos\theta$, which runs over $[-1,3)$ as $\theta$ runs over $(0,\pi]$.`
	},
	{
		id: 'nbhm-2026-q11-minimal-polynomial-rank-sum',
		year: 2026,
		number: 11,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/minimal-polynomials',
		title: 'The Two Eigenvalue Ranks',
		blurb_md: 'The minimal polynomial $x^2-1$ makes $A$ diagonalisable with eigenvalues $\\pm1$.',
		icon: 'x²-1',
		prompt_md: String.raw`Let $A$ be a $4\times4$ complex matrix whose minimal polynomial is $x^2-1$. What is the value of
$$\operatorname{rank}(A+I_4)+\operatorname{rank}(A-I_4)?$$`,
		format: 'short_answer',
		answer: { type: 'number', value: 4, accept: ['4', 'four'] },
		official_answer_md: '4',
		explanation_md: String.raw`The minimal polynomial has distinct roots, so $A$ is diagonalisable with eigenvalues $1$ and $-1$. The rank of $A+I$ is the multiplicity of the eigenvalue $1$, while the rank of $A-I$ is the multiplicity of $-1$. Their sum is $4$.`
	},
	{
		id: 'nbhm-2026-q12-boundary-dominant-holomorphic',
		year: 2026,
		number: 12,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/rouche',
		title: 'The Boundary-Dominant Map',
		blurb_md: 'Apply the maximum modulus principle to $1/f$, then build a double-zero example.',
		icon: '|f|',
		prompt_md: String.raw`Let $D=\{z\in\mathbb C:|z|<1\}$. Let $f$ be holomorphic on a neighbourhood of $\overline D$, with $|f(z)|>2$ for every $z\in\partial D$ and $f(0)=1$. Which statements are true?
(a) $f$ is always non-vanishing in $D$.
(b) $f$ is never non-vanishing in $D$.
(c) $f$ always has a simple zero in $D$.
(d) It is possible for $f$ to have a zero of multiplicity at least $2$ in $D$.`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: 'f is always non-vanishing in D.' },
			{ id: 'b', text_md: 'f is never non-vanishing in D.' },
			{ id: 'c', text_md: 'f always has a simple zero in D.' },
			{ id: 'd', text_md: 'f can have a zero of multiplicity at least 2 in D.' }
		],
		answer: { type: 'multi_choice', value: ['b', 'd'] },
		official_answer_md: '(b) and (d)',
		explanation_md: String.raw`If $f$ had no zero in $D$, then $1/f$ would be holomorphic with $|1/f|<1/2$ on $\partial D$, contradicting $1/f(0)=1$ by the maximum modulus principle. Thus $f$ always has a zero, so (b) holds and (a) fails. The function $(1-z/a)^2$ with $0<a<1/3$ has a double zero at $a$ and satisfies the boundary bound, so (d) holds and (c) fails.`
	},
	{
		id: 'nbhm-2026-q13-laurent-annuli',
		year: 2026,
		number: 13,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/laurent-series',
		title: 'The Rotation-Invariant Annuli',
		blurb_md: 'The singularities at $-1$ and $2$ cut the plane into three rotation-invariant annuli.',
		icon: 'Σaₙ',
		prompt_md: String.raw`Two Laurent series $\sum_{n=-\infty}^{\infty}a_nz^n$ and $\sum_{n=-\infty}^{\infty}b_nz^n$ are distinct if $a_n\ne b_n$ for at least one $n$. In how many distinct Laurent series can
$$f(z)=\frac1{(z+1)^2}+\frac1{(z-2)^3}$$
be expanded on a domain that is preserved by every rotation about $0$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 3, accept: ['3', 'three'] },
		official_answer_md: '3',
		explanation_md: String.raw`The singularities are at $-1$ and $2$, at distances $1$ and $2$ from the origin. The rotation-invariant annuli are $|z|<1$, $1<|z|<2$, and $|z|>2$, and each gives a distinct Laurent expansion.`
	},
	{
		id: 'nbhm-2026-q14-six-zigzags',
		year: 2026,
		number: 14,
		part: 'Part M',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/alternating-permutations',
		title: 'The Sixth Zig-Zag',
		blurb_md: 'The zig-zag numbers begin $1,1,1,2,5,16,61$.',
		icon: 'Z₆',
		prompt_md: String.raw`Let $P=\{a_1,\dots,a_n\}$ be a permutation of $\{1,\dots,n\}$. For $n\ge3$, $P$ is a zig-zag if
$$a_1>a_2<a_3>a_4<\cdots.$$
Let $Z_n$ be the number of zig-zags. Given $Z_3=2$, $Z_4=5$, and $Z_5=16$, find $Z_6$.`,
		format: 'short_answer',
		answer: { type: 'number', value: 61, accept: ['61', 'sixty-one'] },
		official_answer_md: '61',
		explanation_md: String.raw`These are the Euler zig-zag numbers. Continuing the standard recurrence gives $Z_6=61$.`
	},
	{
		id: 'nbhm-2026-q15-minimal-polynomial-function',
		year: 2026,
		number: 15,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/eigenvalues',
		title: 'The Polynomial on the Spectrum',
		blurb_md: 'Factor the minimal polynomial and evaluate $f$ at each eigenvalue.',
		icon: 'f(A)',
		prompt_md: String.raw`Let $A$ be a $3\times3$ matrix with minimal polynomial $x^3-2x^2+x-2$. Let $f(M)=M^4-M^2+I$. Find $\det(f(A))$.`,
		format: 'short_answer',
		answer: { type: 'number', value: 117, accept: ['117'] },
		official_answer_md: '117',
		explanation_md: String.raw`The minimal polynomial factors as $(x^2+1)(x-2)$, so the eigenvalues of $A$ are $2,i,-i$. Then
$$f(2)=13,\qquad f(i)=f(-i)=3,$$
and the determinant is the product $13\cdot3\cdot3=117$.`
	},
	{
		id: 'nbhm-2026-q16-a6-order-five',
		year: 2026,
		number: 16,
		part: 'Part M',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'group-theory/alternating-groups',
		title: 'The Order-Five Elements',
		blurb_md: 'Every $5$-cycle is even, and there are $6\cdot4!$ of them in $S_6$.',
		icon: 'A₆',
		prompt_md: String.raw`Let $A_6$ be the group of all even permutations of $6$ symbols. How many elements of order $5$ are there in $A_6$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 144, accept: ['144'] },
		official_answer_md: '144',
		explanation_md: String.raw`Elements of order $5$ in $S_6$ are $5$-cycles, and every $5$-cycle is even. Choose the fixed symbol in $6$ ways and arrange the other five cyclically in $4!$ ways, giving $6\cdot24=144$.`
	},
	{
		id: 'nbhm-2026-q17-reciprocal-recurrence-floor',
		year: 2026,
		number: 17,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'sequences/asymptotics',
		title: 'The Reciprocal Recurrence',
		blurb_md: 'Squaring gives $a_{n+1}^2=a_n^2+2+1/a_n^2$. Compare with $2n$.',
		icon: 'aₙ',
		prompt_md: String.raw`Let $(a_n)_{n\ge1}$ satisfy $a_1=1$ and
$$a_{n+1}=a_n+\frac1{a_n}.$$
Find $\lfloor a_{100}\rfloor$.`,
		format: 'short_answer',
		answer: { type: 'number', value: 14, accept: ['14', 'fourteen'] },
		official_answer_md: '14',
		explanation_md: String.raw`Squaring the recurrence gives
$$a_{n+1}^2=a_n^2+2+\frac1{a_n^2}.$$
Thus $a_n^2\ge2n-1$, and a standard comparison with $\sqrt{2n}$ gives $a_{100}^2<225$. Hence $14<a_{100}<15$, so the floor is $14$.`
	},
	{
		id: 'nbhm-2026-q18-antiderivative-existence',
		year: 2026,
		number: 18,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/antiderivatives',
		title: 'The Antiderivative Test',
		blurb_md: 'Derivatives have the intermediate value property. Continuous examples pass by the fundamental theorem.',
		icon: 'F′',
		prompt_md: String.raw`For which functions $f:(-1,1)\to\mathbb R$ does there exist a differentiable $F:(-1,1)\to\mathbb R$ with $F'(x)=f(x)$ for all $x$?
(a) $f(x)=|x|$.
(b) $f(x)=-1$ for $x<0$ and $f(x)=1$ for $x\ge0$.
(c) $f(x)=\sin(1/x)$ for $x\ne0$, and $f(0)=0$.
(d) $f(x)=\cos(1/x)$ for $x\ne0$, and $f(0)=1$.`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: String.raw`$f(x)=|x|$` },
			{ id: 'b', text_md: String.raw`$f(x)=-1$ for $x<0$, $f(x)=1$ for $x\ge0$` },
			{ id: 'c', text_md: String.raw`$f(x)=\sin(1/x)$ for $x\ne0$, $f(0)=0$` },
			{ id: 'd', text_md: String.raw`$f(x)=\cos(1/x)$ for $x\ne0$, $f(0)=1$` }
		],
		answer: { type: 'multi_choice', value: ['a', 'c'] },
		official_answer_md: '(a) and (c)',
		explanation_md: String.raw`The continuous function $|x|$ has an antiderivative. The step function in (b) violates the intermediate value property of derivatives. The function in (c) has the antiderivative $\int_0^x\sin(1/t)\,dt$. In (d), a derivative equal to $0$ on a punctured neighbourhood but $1$ at the centre would violate the intermediate value property.`
	},
	{
		id: 'nbhm-2026-q19-diagonal-offdiagonal-basis',
		year: 2026,
		number: 19,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/determinants',
		title: 'The Diagonal-Plus-Offdiagonal Matrix',
		blurb_md: 'The matrix has eigenvalues $1+3x$ and $1-x$ with multiplicities $1$ and $3$.',
		icon: '1+3x',
		prompt_md: String.raw`For which real numbers $x$ do the vectors
$$(1,x,x,x),\quad(x,1,x,x),\quad(x,x,1,x),\quad(x,x,x,1)$$
not form a basis of $\mathbb R^4$?`,
		format: 'short_answer',
		answer: { type: 'set', value: '{1, -1/3}', accept: ['{1, -1/3}', '1, -1/3', 'x=1 or x=-1/3'] },
		official_answer_md: String.raw`$1$ and $-1/3$`,
		explanation_md: String.raw`The matrix has diagonal entries $1$ and off-diagonal entries $x$. Its eigenvalues are $1+3x$ (once) and $1-x$ (three times), so it is singular exactly when $1+3x=0$ or $1-x=0$, i.e. $x=-1/3$ or $x=1$.`
	},
	{
		id: 'nbhm-2026-q20-cube-root-invariant-even',
		year: 2026,
		number: 20,
		part: 'Part M',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/functional-equations',
		title: 'The Cube-Root Invariance',
		blurb_md: 'Iterating the real cube root sends every nonzero point to $1$.',
		icon: '∛x',
		prompt_md: String.raw`Let $f:[-1,1]\to\mathbb R$ be even and satisfy
$$f(x)=f(\sqrt[3]{x})\qquad\text{for all }x\in[-1,1].$$
Assume $f$ is continuous at $x=1$. What is the most specific conclusion possible about $f$?`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'f is constant on [-1,0) union (0,1]',
			accept: [
				'f is constant on [-1,0) union (0,1]',
				'f is constant on [-1,0)∪(0,1]',
				'f is constant away from 0'
			]
		},
		official_answer_md: String.raw`$f|_{[-1,0)\cup(0,1]}$ is constant`,
		explanation_md: String.raw`For $0<x<1$, the iterates $x^{1/3^n}$ tend to $1$. Continuity at $1$ gives
$$f(x)=f(x^{1/3^n})\to f(1),$$
so $f$ is constant on $(0,1]$. Since $f$ is even, it takes the same constant value on $[-1,0)$. The value at $0$ is not constrained.`
	},
	{
		id: 'nbhm-2026-q21-nonlinear-second-order',
		year: 2026,
		number: 21,
		part: 'Part M',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'differential-equations/nonlinear',
		title: 'The Squared-Velocity Equation',
		blurb_md: 'Set $v=x\\prime$. The equation becomes first order and separable.',
		icon: 'x″',
		prompt_md: String.raw`Consider the ODE
$$x''+(x')^2=0\qquad\text{on }(0,\infty).$$
Then:
(a) It has two linearly independent solutions on $(0,\infty)$.
(b) It has at most two linearly independent solutions on $(0,\infty)$.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: 'The equation has two linearly independent solutions.' },
			{ id: 'b', text_md: 'The equation has at most two linearly independent solutions.' }
		],
		answer: { type: 'boolean_pair', value: [true, false] },
		official_answer_md: '(a) True; (b) False',
		answer_variants: ['True, False', 'T, F'],
		explanation_md: String.raw`With $v=x'$, the equation is $v'+v^2=0$, so $v=1/(t+C)$ and $x=\ln(t+C)+D$. Different positive constants $C$ give solutions such as $\ln(t+1)$ and $\ln(t+2)$, which are not scalar multiples. Hence there are at least two independent solutions, and in fact infinitely many, so (a) is true and (b) is false.`
	},
	{
		id: 'nbhm-2026-q22-supremum-of-functions',
		year: 2026,
		number: 22,
		part: 'Part M',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'real-analysis/supremum',
		title: 'The Supremum of a Sequence',
		blurb_md: 'The pointwise supremum of continuous functions need not be continuous or differentiable.',
		icon: 'sup',
		prompt_md: String.raw`Given functions $f_n:[0,1]\to[-1,1]$, define
$$h(x)=\sup\{f_1(x),f_2(x),f_3(x),\dots\}.$$
Then:
(a) If every $f_n$ is continuous, then $h$ is continuous.
(b) If every $f_n$ is non-negative and differentiable, then $h$ is differentiable.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: 'Continuity of every $f_n$ forces continuity of $h$.' },
			{ id: 'b', text_md: 'Non-negative differentiability of every $f_n$ forces differentiability of $h$.' }
		],
		answer: { type: 'boolean_pair', value: [false, false] },
		official_answer_md: '(a) False; (b) False',
		answer_variants: ['False, False', 'F, F'],
		explanation_md: String.raw`Take $f_n(x)=x^n$ on $[0,1]$. Each $f_n$ is non-negative, continuous, and differentiable, but
$$h(x)=\begin{cases}0,&x<1,\\1,&x=1,\end{cases}$$
which is neither continuous nor differentiable at $1$. Both assertions fail.`
	},
	{
		id: 'nbhm-2026-q23-invertible-commutator-identity',
		year: 2026,
		number: 23,
		part: 'Part M',
		section: 'Section 2',
		kit: 'linear',
		topic: 'linear-algebra/matrix-inverses',
		title: 'The Two-Sided Invertibility',
		blurb_md: 'Use $(I-BA)^{-1}=I+B(I-AB)^{-1}A$.',
		icon: 'I-AB',
		prompt_md: String.raw`Let $F$ be a field, $n\ge2$, and let $A,B$ be $n\times n$ matrices over $F$. Then:
(a) Whenever $I_n-AB$ is invertible, $I_n-BA$ is necessarily invertible.
(b) Whenever both are invertible, $(I_n-BA)^{-1}$ can be expressed as an $F$-linear combination of monomials in $I_n,A,B,(I_n-AB)^{-1}$.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: String.raw`$I-AB$ invertible implies $I-BA$ invertible.` },
			{ id: 'b', text_md: String.raw`$(I-BA)^{-1}$ is a polynomial expression in $I,A,B,(I-AB)^{-1}$.` }
		],
		answer: { type: 'boolean_pair', value: [true, true] },
		official_answer_md: '(a) True; (b) True',
		answer_variants: ['True, True', 'T, T'],
		explanation_md: String.raw`The identity
$$(I-BA)^{-1}=I+B(I-AB)^{-1}A$$
proves both statements. It also shows the inverse is a polynomial expression in the listed matrices.`
	},
	{
		id: 'nbhm-2026-q24-uniform-continuity-and-metrics',
		year: 2026,
		number: 24,
		part: 'Part M',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'real-analysis/uniform-continuity',
		title: 'The Comb and the New Metric',
		blurb_md: 'On each short interval $x^2$ varies little; a quadratic distortion changes uniform continuity but not Cauchy sequences.',
		icon: 'x²',
		prompt_md: String.raw`Let $\mathbb R$ have the usual metric $d$, and let $S=\bigcup_{n\ge1}[n,n+n^{-2}]$. Then:
(a) The function $f:S\to\mathbb R$, $f(x)=x^2$, is uniformly continuous.
(b) There is a metric $D$ on $\mathbb R$ such that $(\mathbb R,d)$ and $(\mathbb R,D)$ have the same Cauchy sequences, and the identity map $(\mathbb R,d)\to(\mathbb R,D)$ is continuous but not uniformly continuous.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: String.raw`$x^2$ is uniformly continuous on $S$.` },
			{ id: 'b', text_md: 'Such a metric $D$ exists.' }
		],
		answer: { type: 'boolean_pair', value: [true, true] },
		official_answer_md: '(a) True; (b) True',
		answer_variants: ['True, True', 'T, T'],
		explanation_md: String.raw`On $[n,n+n^{-2}]$, the oscillation of $x^2$ is at most $(2n+n^{-2})n^{-2}\to0$, and for small distances points cannot lie in different components, so (a) holds. For (b), take $D(x,y)=|x-y|+|x^2-y^2|$; it has the same Cauchy sequences because Cauchy sequences in $d$ are bounded, but the identity is not uniformly continuous since $D(n,n+1/n)\to2$ while $d(n,n+1/n)\to0$.`
	},
	{
		id: 'nbhm-2026-q25-isometries-of-space',
		year: 2026,
		number: 25,
		part: 'Part M',
		section: 'Section 2',
		kit: 'analysis-geometry',
		topic: 'geometry/isometries',
		title: 'The Isometries of Space',
		blurb_md: 'A non-identity rotation fixes its axis. Every isometry of $\\mathbb R^3$ is a product of at most four plane reflections.',
		icon: 'R³',
		prompt_md: String.raw`Let $f:\mathbb R^3\to\mathbb R^3$ be an isometry of $(\mathbb R^3,d)$ that is not the identity. Then:
(a) If $f$ is orientation preserving and fixes the origin, then $\{x\in\mathbb R^3:f(x)=x\}$ is a one-dimensional subspace.
(b) A composition of reflections in at most four distinct affine planes is sufficient to express $f$.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: 'The fixed set in (a) is a one-dimensional subspace.' },
			{ id: 'b', text_md: 'At most four affine plane reflections suffice.' }
		],
		answer: { type: 'boolean_pair', value: [true, true] },
		official_answer_md: '(a) True; (b) True',
		answer_variants: ['True, True', 'T, T'],
		explanation_md: String.raw`An orientation-preserving isometry fixing the origin is a rotation. Since it is not the identity, its fixed set is its rotation axis, a one-dimensional subspace. In $\mathbb R^3$, every isometry is a composition of at most $3+1=4$ affine plane reflections.`
	},
	{
		id: 'nbhm-2026-q26-d4-degree-four-subfields',
		year: 2026,
		number: 26,
		part: 'Part D',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'galois-theory/dihedral-group',
		title: 'The Degree-Four Subfields',
		blurb_md: 'Degree-four subfields correspond to subgroups of order two in $D_4$.',
		icon: 'D₄',
		prompt_md: String.raw`Let $K/\mathbb Q$ be a Galois extension with Galois group $D_4$, the dihedral group with $8$ elements. How many intermediate fields $\mathbb Q\subsetneq L\subsetneq K$ satisfy $[L:\mathbb Q]=4$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 5, accept: ['5', 'five'] },
		official_answer_md: '5',
		explanation_md: String.raw`By the Galois correspondence, $[L:\mathbb Q]=4$ corresponds to a subgroup $H\le D_4$ of index $4$, hence of order $2$. The dihedral group $D_4$ has five subgroups of order $2$: four reflections and the central rotation $r^2$.`
	},
	{
		id: 'nbhm-2026-q27-finite-difference-factorial',
		year: 2026,
		number: 27,
		part: 'Part D',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/finite-differences',
		title: 'The 2026th Finite Difference',
		blurb_md: 'The sum is the $2026$-th finite difference of $x^{2026}$ at $0$.',
		icon: 'Δ²⁰',
		prompt_md: String.raw`Evaluate
$$\sum_{k=0}^{2026}(-1)^k\binom{2026}{k}(2026-k)^{2026}.$$`,
		format: 'short_answer',
		answer: { type: 'expression', value: '2026!', accept: ['2026!', 'factorial(2026)'] },
		official_answer_md: String.raw`$2026!$`,
		explanation_md: String.raw`This is the $n$-th finite difference of $x^n$ at $0$, with $n=2026$:
$$\sum_{k=0}^{n}(-1)^k\binom{n}{k}(n-k)^n=n!.$$`
	},
	{
		id: 'nbhm-2026-q28-which-quotients-are-fields',
		year: 2026,
		number: 28,
		part: 'Part D',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'algebra/quotient-rings',
		title: 'The Field Quotients',
		blurb_md: 'Check irreducibility over the prime field, and watch for zero divisors in two variables.',
		icon: 'Fₚ',
		prompt_md: String.raw`Let $\mathbb F_p$ denote the field with $p$ elements. Which of the following rings are fields?
(a) $\mathbb F_7[x,y]/\langle x^2+1,\ y+x\rangle$
(b) $\mathbb F_7[x]/\langle x^2+1\rangle$
(c) $\mathbb F_{11}[x]/\langle x^3+2x+5\rangle$
(d) $\mathbb F_{11}[x,y]/\langle x^2+1,\ y^{11}-y-2xy\rangle$`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: String.raw`$\mathbb F_7[x,y]/\langle x^2+1,\ y+x\rangle$` },
			{ id: 'b', text_md: String.raw`$\mathbb F_7[x]/\langle x^2+1\rangle$` },
			{ id: 'c', text_md: String.raw`$\mathbb F_{11}[x]/\langle x^3+2x+5\rangle$` },
			{ id: 'd', text_md: String.raw`$\mathbb F_{11}[x,y]/\langle x^2+1,\ y^{11}-y-2xy\rangle$` }
		],
		answer: { type: 'multi_choice', value: ['a', 'b'] },
		official_answer_md: '(a), (b)',
		explanation_md: String.raw`Over $\mathbb F_7$, $-1$ is not a square, so $x^2+1$ is irreducible. Hence (b) is $\mathbb F_{49}$, and in (a) the relation $y=-x$ leaves the same field. In (c), $x=4$ is a root of $x^3+2x+5$ modulo $11$, so the quotient is not a field. In (d), the relation factors as $y(y^{10}-1-2x)=0$, producing zero divisors.`
	},
	{
		id: 'nbhm-2026-q29-last-digits-of-powers',
		year: 2026,
		number: 29,
		part: 'Part D',
		section: 'Section 1',
		kit: 'algebra',
		topic: 'number-theory/p-adic-valuations',
		title: 'The Last Digits of Powers',
		blurb_md: 'The difference is $5^N(5^k-1)$. Compare the power of $2$ with $k$.',
		icon: '5ᴺ',
		prompt_md: String.raw`What is the largest positive integer $k$ such that $5^N$ and $5^{N+k}$ have the same last $k$ decimal digits for all $N$ sufficiently large?`,
		format: 'short_answer',
		answer: { type: 'number', value: 4, accept: ['4', 'four'] },
		official_answer_md: '4',
		explanation_md: String.raw`We need $10^k\mid 5^N(5^k-1)$. The factor $5^N$ supplies the $5^k$, so we need $2^k\mid5^k-1$. Now $v_2(5^k-1)=v_2(k)+2$ for even $k$, and $2$ for odd $k$. The inequality $k\le v_2(k)+2$ holds up to $k=4$ and fails for $k\ge5$.`
	},
	{
		id: 'nbhm-2026-q30-normal-family-root-limit',
		year: 2026,
		number: 30,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis-geometry',
		topic: 'complex-analysis/normal-families',
		title: 'The Principal Root Limit',
		blurb_md: 'The functions form a normal family. A bounded sequence in the closed disc has a convergent subsequence.',
		icon: 'fᵖ',
		prompt_md: String.raw`Let $D=\{z\in\mathbb C:|z|<1\}$. Let $x_n\in(0,1)$ with $x_n\to0$, and let $f_n$ be non-constant, continuous on $\overline D$, holomorphic on $D$, and map $D$ into $\{x+iy\in D:x\ge0\}$. Let $(\cdot)^{1/p}$ denote the principal holomorphic $p$-th root. Suppose $p_n$ is increasing and
$$\lim_{n\to\infty}(f_n(0))^{1/p_n}$$
exists and is not equal to $1$. Which statements are true?
(a) There always exists a subsequence $n_k$ with $(f_{n_k}(x_{n_k}))^{1/p_{n_k}}\to1$.
(b) There always exists a subsequence $n_k$ with $f_{n_k}(x_{n_k})$ convergent.
(c) The sequence $f_n(x_n)$ is never convergent.
(d) For any such $x_n,f_n$, there exist $p_n$ and a subsequence $n_k$ with $(f_{n_k}(x_{n_k}))^{1/p_{n_k}}\to1$.`,
		format: 'multi_select',
		options: [
			{ id: 'a', text_md: 'A subsequence of the principal roots always tends to 1.' },
			{ id: 'b', text_md: 'A subsequence of $f_n(x_n)$ always converges.' },
			{ id: 'c', text_md: '$f_n(x_n)$ is never convergent.' },
			{ id: 'd', text_md: 'For every choice, the roots can be forced to tend to 1.' }
		],
		answer: { type: 'multi_choice', value: ['b'] },
		official_answer_md: '(b)',
		explanation_md: String.raw`The values $f_n(x_n)$ lie in the compact closed disc, so some subsequence converges; this gives (b). The given root limit is not $1$, which rules out forcing the principal roots to $1$ in general, so (a) and (d) fail, and (c) is too strong.`
	},
	{
		id: 'nbhm-2026-q31-centralizer-of-jordan-block',
		year: 2026,
		number: 31,
		part: 'Part D',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/centralizers',
		title: 'The Centralizer of a Jordan Block',
		blurb_md: 'A matrix whose minimal polynomial has degree $n$ is nonderogatory.',
		icon: '[A]',
		prompt_md: String.raw`Let $n\ge2$, and let $A\in M_n(\mathbb C)$ have minimal polynomial
$$m_A(x)=(x-\lambda)^n$$
for some $\lambda\in\mathbb C\setminus\{0\}$. Describe, in terms of $A$, all matrices $B\in M_n(\mathbb C)$ that commute with $A$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'B = p(A) for some polynomial p',
			accept: ['B = p(A) for some polynomial p', 'B is a polynomial in A', 'B=p(A)']
		},
		official_answer_md: String.raw`$B=p(A)$ for some $p\in\mathbb C[x]$`,
		explanation_md: String.raw`The minimal polynomial has degree $n$, so $A$ is a single Jordan block and is nonderogatory. Every matrix commuting with such a block is a polynomial in that block; hence the centralizer is $\mathbb C[A]$.`
	},
	{
		id: 'nbhm-2026-q32-equal-value-chords',
		year: 2026,
		number: 32,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/intermediate-value-theorem',
		title: 'The Equal-Value Chords',
		blurb_md: 'Sum $f(x+1/n)-f(x)$ over a partition. A zero sum forces a zero or a sign change.',
		icon: '1/n',
		prompt_md: String.raw`Let $f:[0,1]\to\mathbb R$ be continuous with $f(0)=f(1)$. Let $A$ be the set of all positive integers $n$ for which there exist $a_n,b_n\in[0,1]$ with $b_n-a_n=1/n$ and $f(b_n)=f(a_n)$. Describe $A$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'A is the set of all positive integers',
			accept: ['A is the set of all positive integers', 'A = Z+', 'all positive integers', 'A=Z+']
		},
		official_answer_md: String.raw`$A=\mathbb Z_+$`,
		explanation_md: String.raw`Fix $n$ and set $g(x)=f(x+1/n)-f(x)$ for $0\le x\le1-1/n$. Then
$$\sum_{k=0}^{n-1}g(k/n)=f(1)-f(0)=0.$$
If all terms vanish, take $a_n=0$. Otherwise some terms have opposite signs, and the intermediate value theorem gives $g(x)=0$. Hence every positive integer $n$ belongs to $A$.`
	},
	{
		id: 'nbhm-2026-q33-cosine-difference-integral',
		year: 2026,
		number: 33,
		part: 'Part D',
		section: 'Section 1',
		kit: 'analysis',
		topic: 'real-analysis/improper-integrals',
		title: 'The Cosine Difference Integral',
		blurb_md: 'Near $0$ the numerator is quadratic; at infinity its average is constant.',
		icon: '∫cos',
		prompt_md: String.raw`Find the set of all real numbers $a$ for which
$$\int_0^\infty\frac{|\cos(2x)-\cos x|}{x^a}\,dx$$
is finite.`,
		format: 'short_answer',
		answer: { type: 'set', value: '(1,3)', accept: ['(1,3)', '1 < a < 3', '1<a<3'] },
		official_answer_md: String.raw`$(1,3)$`,
		explanation_md: String.raw`Near $0$, $\cos(2x)-\cos x=-\tfrac32x^2+O(x^4)$, so the integrand behaves like $x^{2-a}$; this is integrable exactly when $a<3$. At infinity, $|\cos(2x)-\cos x|$ has a positive average, so the integral behaves like $\int^\infty x^{-a}\,dx$, which converges exactly when $a>1$. Hence $1<a<3$.`
	},
	{
		id: 'nbhm-2026-q34-urn-die-probability',
		year: 2026,
		number: 34,
		part: 'Part D',
		section: 'Section 1',
		kit: 'combinatorics',
		topic: 'combinatorics/probability',
		title: 'The Urn and the Die',
		blurb_md: 'Average the equal-red-and-black probabilities over $N=1,\dots,6$.',
		icon: 'n₁n₂',
		prompt_md: String.raw`An urn contains $n_1$ red and $n_2$ black balls, with $n_1,n_2>0$. A fair six-faced die is thrown, giving $N$. Then $N$ balls are drawn with replacement. What is the probability that an equal number of red and black balls are drawn?`,
		format: 'multi_select',
		options: [
			{
				id: 'a',
				text_md: String.raw`$\frac16\frac{n_1n_2}{(n_1+n_2)^2}+\frac16\frac{n_1^2n_2^2}{(n_1+n_2)^4}+\frac16\frac{n_1^3n_2^3}{(n_1+n_2)^6}$`
			},
			{
				id: 'b',
				text_md: String.raw`$\frac13\frac{n_1n_2}{(n_1+n_2)^2}+\frac{n_1^2n_2^2}{(n_1+n_2)^4}+\frac{10}{3}\frac{n_1^3n_2^3}{(n_1+n_2)^6}$`
			},
			{
				id: 'c',
				text_md: String.raw`$\frac16\frac{n_1n_2}{(n_1+n_2)^2}+\frac16\frac{n_1^2n_2^2}{(n_1+n_2)^4}+\frac16\frac{n_1^3n_2^3}{(n_1+n_2)^6}$`
			},
			{
				id: 'd',
				text_md: String.raw`$\frac{n_1n_2}{(n_1+n_2)^2}+\frac{n_1^2n_2^2}{(n_1+n_2)^4}+\frac{10}{3}\frac{n_1^3n_2^3}{(n_1+n_2)^6}$`
			}
		],
		answer: { type: 'multi_choice', value: ['b'] },
		official_answer_md: '(b)',
		explanation_md: String.raw`Let $p=n_1/(n_1+n_2)$ and $q=n_2/(n_1+n_2)$. Only even $N$ can give equal numbers. For $N=2,4,6$ the probabilities are $2pq$, $6p^2q^2$, and $20p^3q^3$. Averaging over the die gives
$$\frac13pq+p^2q^2+\frac{10}{3}p^3q^3,$$
which is option (b).`
	},
	{
		id: 'nbhm-2026-q35-similar-matrices-over-f3',
		year: 2026,
		number: 35,
		part: 'Part D',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/conjugacy-classes',
		title: 'The Similar Matrices over F3',
		blurb_md: 'Divide the size of $GL_3(\mathbb F_3)$ by the centralizer of $J$.',
		icon: 'GL₃',
		prompt_md: String.raw`Let $\mathbb F_3$ be the field with $3$ elements, and let
$$J=\begin{pmatrix}1&0&0\\0&1&0\\0&0&-1\end{pmatrix}.$$
How many matrices $B\in M_3(\mathbb F_3)$ are similar to $J$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 117, accept: ['117'] },
		official_answer_md: '117',
		explanation_md: String.raw`The centralizer of $J$ consists of invertible matrices preserving its two eigenspaces, so it has size
$$|GL_2(\mathbb F_3)|\cdot|GL_1(\mathbb F_3)|=(8\cdot6)\cdot2=96.$$
Thus the conjugacy class has size
$$\frac{|GL_3(\mathbb F_3)|}{96}=\frac{26\cdot24\cdot18}{96}=117.$$`
	},
	{
		id: 'nbhm-2026-q36-strict-convexity',
		year: 2026,
		number: 36,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis-geometry',
		topic: 'functional-analysis/strict-convexity',
		title: 'The Strictly Convex Norm',
		blurb_md: 'The $\\ell^1$ unit ball has flat faces. Strict convexity forces a unique norming point.',
		icon: '‖x‖',
		prompt_md: String.raw`A Banach space $(X,\|\cdot\|)$ is strictly convex if $\|x\|=1=\|y\|$ and $x\ne y$ imply $\|(x+y)/2\|<1$. Then:
(a) $(\mathbb R^n,\|\cdot\|_1)$, $n\ge2$, is not strictly convex.
(b) For every nonzero bounded linear functional $f$ on a strictly convex Banach space $X$, there is at most one $x\in X$ with $\|x\|=1$ and $f(x)=\|f\|_{op}$.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: String.raw`$(\mathbb R^n,\|\cdot\|_1)$ is not strictly convex.` },
			{ id: 'b', text_md: 'A nonzero functional has at most one norming unit vector.' }
		],
		answer: { type: 'boolean_pair', value: [true, true] },
		official_answer_md: '(a) True; (b) True',
		answer_variants: ['True, True', 'T, T'],
		explanation_md: String.raw`In $\ell^1$, the unit vectors $e_1,e_2$ satisfy $\|(e_1+e_2)/2\|_1=1$, so (a) holds. If two distinct unit vectors $x,y$ both satisfied $f(x)=f(y)=\|f\|$, then the midpoint would have norm $<1$ but $f((x+y)/2)=\|f\|$, contradicting the definition of the operator norm. Hence (b) holds.`
	},
	{
		id: 'nbhm-2026-q37-irreducibility-checks',
		year: 2026,
		number: 37,
		part: 'Part D',
		section: 'Section 2',
		kit: 'algebra',
		topic: 'algebra/irreducibility',
		title: 'The Irreducibility Checks',
		blurb_md: 'Eisenstein at $5$ handles the first. Over $\\mathbb F_3$, check roots and quadratic factors.',
		icon: 'irr',
		prompt_md: String.raw`For a ring $R$, let $R[x]$ denote the polynomial ring. Then:
(a) $x^5+5x^2+10$ is irreducible in $\mathbb Q[x]$.
(b) $x^5+2x+1$ is irreducible in $\mathbb F_3[x]$.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: String.raw`$x^5+5x^2+10$ is irreducible over $\mathbb Q$.` },
			{ id: 'b', text_md: String.raw`$x^5+2x+1$ is irreducible over $\mathbb F_3$.` }
		],
		answer: { type: 'boolean_pair', value: [true, true] },
		official_answer_md: '(a) True; (b) True',
		answer_variants: ['True, True', 'T, T'],
		explanation_md: String.raw`The first polynomial is Eisenstein at $5$: all non-leading coefficients are divisible by $5$, and the constant term $10$ is not divisible by $25$. For the second, there are no roots in $\mathbb F_3$, and checking the three irreducible quadratics over $\mathbb F_3$ shows none divides it; hence it is irreducible.`
	},
	{
		id: 'nbhm-2026-q38-diophantine-positive-solutions',
		year: 2026,
		number: 38,
		part: 'Part D',
		section: 'Section 2',
		kit: 'algebra',
		topic: 'number-theory/diophantine',
		title: 'The Positive Diophantine Count',
		blurb_md: 'Large coprime coefficients isolate one solution. For any count, $x+y=k+1$ is enough.',
		icon: 'a,b',
		prompt_md: String.raw`Consider linear Diophantine equations $ax+by=c$ with $a,b,c\in\mathbb Z$ and solutions restricted to positive integers. Then:
(a) Given any positive integers $m,n$, there is an equation $ax+by=c$ whose only positive solution is $(m,n)$.
(b) For any positive integer $k$, there is an equation $ax+by=c$ with exactly $k$ positive solutions.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: 'Any prescribed pair can be made the unique positive solution.' },
			{ id: 'b', text_md: 'Any prescribed positive number of solutions can be achieved.' }
		],
		answer: { type: 'boolean_pair', value: [true, true] },
		official_answer_md: '(a) True; (b) True',
		answer_variants: ['True, True', 'T, T'],
		explanation_md: String.raw`For (a), choose coprime $a>n$, $b>m$ and set $c=am+bn$. The general solution moves by $(b,-a)$, which immediately leaves the positive quadrant. For (b), the equation $x+y=k+1$ has exactly $k$ positive solutions.`
	},
	{
		id: 'nbhm-2026-q39-rational-comb-retractions',
		year: 2026,
		number: 39,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis-geometry',
		topic: 'topology/deformation-retracts',
		title: 'The Rational Comb',
		blurb_md: 'The teeth slide down to the base, and the base slides to $(1,0)$. The left tip is different.',
		icon: 'comb',
		prompt_md: String.raw`Consider the subspace
$$X=\bigl([0,1]\times\{0\}\bigr)\cup\bigcup_{r\in\mathbb Q\cap[0,1]}\bigl(\{r\}\times[0,1-r]\bigr)\subset\mathbb R^2.$$
Then:
(a) $X$ deformation retracts to the point $(0,1)$.
(b) $X$ deformation retracts to the point $(1,0)$.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: 'X deformation retracts to (0,1).' },
			{ id: 'b', text_md: 'X deformation retracts to (1,0).' }
		],
		answer: { type: 'boolean_pair', value: [false, true] },
		official_answer_md: '(a) False; (b) True',
		answer_variants: ['False, True', 'F, T'],
		explanation_md: String.raw`Each vertical tooth can be slid down to the base, and the base interval then retracts to $(1,0)$, giving (b). The teeth accumulate at $(1,0)$, so the comb cannot be collapsed continuously onto the opposite tip $(0,1)$ while fixing it; hence (a) fails.`
	},
	{
		id: 'nbhm-2026-q40-lp-integrability-set',
		year: 2026,
		number: 40,
		part: 'Part D',
		section: 'Section 2',
		kit: 'analysis',
		topic: 'real-analysis/lp-spaces',
		title: 'The Integrability Exponent Set',
		blurb_md: 'The set of exponents for which $f$ is integrable is an interval.',
		icon: 'S_f',
		prompt_md: String.raw`Let $f:[0,\infty)\to[0,\infty)$ be continuous and not identically zero. Define
$$S_f=\left\{t\in(0,\infty):\int_0^\infty f(x)^t\,dx<\infty\right\}.$$
Then:
(a) $S_f$ is connected whenever $S_f\ne\varnothing$.
(b) There exists such an $f$ for which $S_f$ is a non-empty finite set.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: String.raw`$S_f$ is connected if non-empty.` },
			{ id: 'b', text_md: String.raw`A non-empty finite $S_f$ is possible.` }
		],
		answer: { type: 'boolean_pair', value: [true, false] },
		official_answer_md: '(a) True; (b) False',
		answer_variants: ['True, False', 'T, F'],
		explanation_md: String.raw`By Hölder's inequality, if $f\in L^p\cap L^r$ with $p<q<r$, then $f\in L^q$; hence $S_f$ is an interval. A non-empty interval of positive real numbers is infinite, so it cannot be a non-empty finite set.`
	}
];
