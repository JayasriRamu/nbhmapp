import type { ArchiveQuestion } from './types';

export const linearQuestions: ArchiveQuestion[] = [
	{
		id: 'nbhm-2025-q08-rank-one-determinant',
		number: 8,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/determinants',
		title: 'The Rank-One Echo',
		blurb_md:
			'A rank-one matrix has a one-dimensional image and a large kernel. That makes the determinant of $A+I$ depend on only one trace.',
		icon: 'det',
		prompt_md: String.raw`Let $A$ be an $n\times n$ real matrix of rank $1$, where $n\ge2$. Find $\det(A+I)$ in terms of $A$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'tr(A)+1',
			accept: ['tr(A)+1', 'Trace(A)+1', 'trace(A)+1', 'tr A + 1', 'tr(A) + 1', '1+tr(A)']
		},
		official_answer_md: '$\\operatorname{Trace}(A)+1$',
		answer_variants: ['tr(A)+1', 'trace(A)+1', '1+tr(A)'],
		explanation_md: String.raw`A rank-one matrix has $0$ as an eigenvalue with multiplicity at least $n-1$. Its remaining eigenvalue is $\operatorname{tr}(A)$. Therefore the eigenvalues of $A+I$ are $1$ with multiplicity $n-1$ and $1+\operatorname{tr}(A)$ with multiplicity one. The determinant is $1+\operatorname{tr}(A)$.`
	},
	{
		id: 'nbhm-2025-q11-polynomial-basis-degrees',
		number: 11,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/polynomial-spaces',
		title: 'The Missing Degree',
		blurb_md:
			'A basis of $P_4$ has five polynomials. Their degrees can spread out or collapse, but they cannot omit too many levels.',
		icon: 'P₄',
		prompt_md: String.raw`Let $P_4$ be the real vector space of polynomials of degree at most $4$. Given a basis $B=\{p_0,\dots,p_4\}$ of $P_4$, let $S_B$ be the set of degrees of the $p_i$. What are the possible cardinalities of $S_B$?`,
		format: 'short_answer',
		answer: {
			type: 'set',
			value: '{1,2,3,4,5}',
			accept: ['{1,2,3,4,5}', '1,2,3,4,5', '1 to 5', '1-5', 'all integers 1 to 5']
		},
		official_answer_md: '$1,2,3,4,5$',
		answer_variants: ['{1,2,3,4,5}', '1,2,3,4,5'],
		explanation_md: String.raw`At least one basis polynomial must have degree $4$, since otherwise all five lie in the four-dimensional space $P_3$. This condition is also sufficient for every cardinality. For cardinality $1$, the five polynomials $x^4,x^4+x^3,x^4+x^2,x^4+x,x^4+1$ all have degree $4$ and form a basis, because their differences are $x^3,x^2,x,1$. For cardinality $5$, the monomials $1,x,x^2,x^3,x^4$ work, and intermediate cases are obtained by mixing these constructions.`
	},
	{
		id: 'nbhm-2025-q19-trace-left-multiplication',
		number: 19,
		part: 'Part M',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/trace',
		title: 'The Left-Multiplication Trace',
		blurb_md:
			'Left multiplication is a linear map on the $n^2$-dimensional space of matrices. Its trace can be read column by column.',
		icon: 'tr',
		prompt_md: String.raw`Let $V=M_n(\mathbb R)$ and let $A\in V$. Consider the linear map $T(X)=AX$ for all $X\in V$. Find $\operatorname{tr}(T)$ in terms of $A$.`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: 'n tr(A)',
			accept: ['n tr(A)', 'n Trace(A)', 'n trace(A)', 'n*tr(A)', 'n·tr(A)', 'n tr A']
		},
		official_answer_md: '$n\\operatorname{Trace}(A)$',
		answer_variants: ['n tr(A)', 'n trace(A)', 'n*tr(A)'],
		explanation_md: String.raw`Use the basis $E_{ij}$ of matrix units. The coefficient of $E_{ij}$ in $T(E_{ij})=AE_{ij}$ is $a_{ii}$, so the trace of $T$ is $\sum_{i,j}a_{ii}=n\sum_i a_{ii}=n\operatorname{tr}(A)$.`
	},
	{
		id: 'nbhm-2025-q24-vector-space-subsets',
		number: 24,
		part: 'Part M',
		section: 'Section 2',
		kit: 'linear',
		topic: 'linear-algebra/vector-space-axioms',
		title: 'The Unbounded Vector Space',
		blurb_md:
			'A vector space structure can live on a bounded set if the scalar action is unusual. Addition can also be redefined away from the usual one.',
		icon: 'V',
		prompt_md: String.raw`Let $V$ be a subset of $\mathbb R$. Decide each assertion.
(a) If $V$ can be endowed with the structure of a non-zero real vector space, then $V$ must be unbounded.
(b) On $V=(0,\infty)$ define $x\oplus y=xy$. There is no scalar multiplication making $V$ a real vector space with this addition.`,
		format: 'true_false_pair',
		assertions: [
			{
				id: 'a',
				text_md: String.raw`If $V$ can be endowed with a non-zero real vector space structure, then $V$ must be unbounded.`
			},
			{
				id: 'b',
				text_md: String.raw`On $V=(0,\infty)$ with $x\oplus y=xy$, no scalar multiplication makes $V$ a real vector space.`
			}
		],
		answer: { type: 'boolean_pair', value: [false, false] },
		official_answer_md: '(a) False; (b) False',
		answer_variants: ['False, False', 'F, F'],
		explanation_md: String.raw`For (a), the interval $(0,1)$ has the cardinality of the continuum, so a bijection $(0,1)\to\mathbb R$ transports the usual real vector space structure to $(0,1)$; this gives a non-zero real vector space structure on a bounded set. For (b), on $V=(0,\infty)$ with multiplication as addition, the identity is $1$, and scalar multiplication $\lambda\cdot x=x^\lambda$ makes $V$ a real vector space.`
	},
	{
		id: 'nbhm-2025-q25-matrix-exponential',
		number: 25,
		part: 'Part M',
		section: 'Section 2',
		kit: 'linear',
		topic: 'linear-algebra/matrix-exponential',
		title: 'The Exponential Identity',
		blurb_md:
			'If $e^A=I$, the eigenvalues of $A$ are constrained, but the trace need not vanish because eigenvalues can repeat with a twist.',
		icon: 'eᴬ',
		prompt_md: String.raw`Let $A$ be a non-zero $2\times2$ complex matrix such that $\exp(A)=I_2$. Decide each assertion.
(a) $A$ is diagonalizable.
(b) $\operatorname{tr}(A)=0$.`,
		format: 'true_false_pair',
		assertions: [
			{ id: 'a', text_md: String.raw`$A$ is diagonalizable.` },
			{ id: 'b', text_md: String.raw`$\operatorname{tr}(A)=0$.` }
		],
		answer: { type: 'boolean_pair', value: [true, false] },
		official_answer_md: '(a) True; (b) False',
		answer_variants: ['True, False', 'T, F'],
		explanation_md: String.raw`The eigenvalues of $A$ lie in $2\pi i\mathbb Z$. If a non-zero matrix has a repeated eigenvalue and is not diagonalizable, its exponential has a nilpotent term and cannot be $I$. Hence $A$ is diagonalizable. The trace is $2\pi i(k+\ell)$, which is zero only when $k+\ell=0$; for example $\operatorname{diag}(2\pi i,-2\pi i)$ has trace $0$, but $\operatorname{diag}(2\pi i,2\pi i)$ has trace $4\pi i$.`
	},
	{
		id: 'nbhm-2025-q32-minimal-polynomial-block',
		number: 32,
		part: 'Part D',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/minimal-polynomials',
		title: 'The Jordan Block Lift',
		blurb_md:
			'Appending an identity in the upper-right corner lets a nilpotent part act one step longer. The exponent of each factor rises by one.',
		icon: 'λ',
		prompt_md: String.raw`Let $\prod_i(x-\lambda_i)^{n_i}$, with $n_i\in\mathbb Z^+$, be the minimal polynomial of an $n\times n$ real matrix $A$, $n\ge2$. Find the minimal polynomial of
$$\begin{pmatrix}A&I\\0&A\end{pmatrix}.$$`,
		format: 'short_answer',
		answer: {
			type: 'text',
			value: '∏(x-λ_i)^{n_i+1}',
			accept: [
				'∏(x-λ_i)^{n_i+1}',
				'prod (x-λ_i)^{n_i+1}',
				'product (x-lambda_i)^(n_i+1)',
				'the same product with each exponent increased by 1',
				'∏(x-λi)^(ni+1)'
			]
		},
		official_answer_md: '$\\prod_i(x-\\lambda_i)^{n_i+1}$',
		answer_variants: ['prod (x-λ_i)^{n_i+1}', 'each exponent increased by 1'],
		explanation_md: String.raw`The block matrix has the same eigenvalues as $A$. For each eigenvalue $\lambda_i$, the largest Jordan block for $A$ has size equal to the exponent $n_i$; the upper-right identity connects the two copies of that block and increases the largest Jordan block size by one. Hence the minimal polynomial is $\prod_i(x-\lambda_i)^{n_i+1}$.`
	},
	{
		id: 'nbhm-2025-q35-skew-determinant',
		number: 35,
		part: 'Part D',
		section: 'Section 1',
		kit: 'linear',
		topic: 'linear-algebra/skew-symmetric-matrices',
		title: 'The Skew Determinant Range',
		blurb_md:
			'For a real skew-symmetric matrix, the determinant is a square. In dimension four, every non-negative real number can occur.',
		icon: 'Λ',
		prompt_md: String.raw`Identify explicitly the set
$$\{\det(A-A^T)\in\mathbb R:A\in M_4(\mathbb R)\}.$$`,
		format: 'short_answer',
		answer: {
			type: 'set',
			value: '[0,∞)',
			accept: ['[0,∞)', '[0,infinity)', '[0,infty)', 'nonnegative reals', 'x>=0', 'all non-negative real numbers']
		},
		official_answer_md: '$[0,\\infty)$',
		answer_variants: ['[0,infinity)', 'nonnegative reals'],
		explanation_md: String.raw`$A-A^T$ is skew-symmetric, and its determinant is the square of its Pfaffian, so it is non-negative. Conversely, the block matrix with $2\times2$ blocks $\begin{pmatrix}0&c\\-c&0\end{pmatrix}$ has determinant $c^4$, and every $c^4\ge0$ occurs.`
	}
];
