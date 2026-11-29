import type { TopicKit, ArchiveQuestion } from './types';

const linearExtras: ArchiveQuestion[] = [
	{
		id: 'linear-bank-p4-dimension',
		number: -1,
		part: 'Practice bank',
		section: 'Archive-style drill',
		kit: 'linear',
		topic: 'linear-algebra/polynomial-spaces',
		title: 'The dimension of P4',
		blurb_md: 'Count the coefficients of a polynomial of degree at most four.',
		icon: 'P₄',
		prompt_md: String.raw`What is the dimension of the real vector space of polynomials of degree at most $4$?`,
		format: 'short_answer',
		answer: { type: 'number', value: 5, accept: ['5', 'five'] },
		official_answer_md: '5',
		explanation_md: String.raw`The monomials $1,x,x^2,x^3,x^4$ form a basis, so the dimension is $5$.`
	}
];

const analysisGeometryExtras: ArchiveQuestion[] = [
	{
		id: 'functional-bank-evaluation-norm',
		number: -1,
		part: 'Practice bank',
		section: 'Archive-style drill',
		kit: 'analysis-geometry',
		topic: 'functional-analysis/operator-norms',
		title: 'The norm of evaluation at zero',
		blurb_md: 'Bound a linear functional by the supremum norm.',
		icon: '‖·‖',
		prompt_md: String.raw`What is the operator norm of the evaluation functional $f \mapsto f(0)$ on $C[0,1]$ with the supremum norm?`,
		format: 'short_answer',
		answer: { type: 'number', value: 1, accept: ['1', 'one'] },
		official_answer_md: '1',
		explanation_md: String.raw`For every $f$, $|f(0)|\le \|f\|_\infty$, so the norm is at most $1$. The constant function $f=1$ attains the value $1$, so the norm is exactly $1$.`
	}
];

const combinatoricsExtras: ArchiveQuestion[] = [
	{
		id: 'comb-bank-odd-four-digit',
		number: -1,
		part: 'Practice bank',
		section: 'Archive-style drill',
		kit: 'combinatorics',
		topic: 'combinatorics/counting',
		title: 'Odd four-digit strings',
		blurb_md: 'A parity constraint fixes the last digit.',
		icon: '4',
		prompt_md: String.raw`How many $4$-digit numbers using only the digits $2,3,5,7$, with repetition allowed, are odd?`,
		format: 'short_answer',
		answer: { type: 'number', value: 128, accept: ['128'] },
		official_answer_md: '128',
		explanation_md: String.raw`The last digit must be $3$ or $7$, giving $2$ choices. The first three digits are free, giving $4^3=64$ choices, so the total is $128$.`
	},
	{
		id: 'comb-bank-five-boxes-three-balls',
		number: -2,
		part: 'Practice bank',
		section: 'Archive-style drill',
		kit: 'combinatorics',
		topic: 'combinatorics/arrangements',
		title: 'Three balls in five boxes',
		blurb_md: 'Choose the occupied boxes.',
		icon: '○○',
		prompt_md: String.raw`In how many ways can $3$ identical balls be placed in $5$ boxes so that each box contains at most one ball?`,
		format: 'short_answer',
		answer: { type: 'number', value: 10, accept: ['10', 'C(5,3)', 'binom(5,3)'] },
		official_answer_md: '10',
		explanation_md: String.raw`Choose $3$ of the $5$ boxes: $\binom{5}{3}=10$.`
	},
	{
		id: 'comb-bank-derangement-three',
		number: -3,
		part: 'Practice bank',
		section: 'Archive-style drill',
		kit: 'combinatorics',
		topic: 'combinatorics/probability',
		title: 'Derangements of three points',
		blurb_md: 'Count the permutations with no fixed point.',
		icon: '3!',
		prompt_md: String.raw`For a uniformly random permutation of $\{1,2,3\}$, what is the probability that no point is fixed?`,
		format: 'short_answer',
		answer: { type: 'text', value: '1/3', accept: ['1/3', '2/6', 'one third'] },
		official_answer_md: '$1/3$',
		explanation_md: String.raw`There are $2$ derangements out of $6$ permutations, so the probability is $2/6=1/3$.`
	},
	{
		id: 'comb-bank-average-three',
		number: -4,
		part: 'Practice bank',
		section: 'Archive-style drill',
		kit: 'combinatorics',
		topic: 'sequences/repeated-averaging',
		title: 'Average of three powers',
		blurb_md: 'Repeat the consecutive averaging on a three-term sequence.',
		icon: '⋮',
		prompt_md: String.raw`Starting with $(2,4,8)$, repeatedly average consecutive terms until one term remains. What is the final term?`,
		format: 'short_answer',
		answer: { type: 'text', value: '9/2', accept: ['9/2', '4.5', 'four and a half'] },
		official_answer_md: '$9/2$',
		explanation_md: String.raw`The first average sequence is $(3,6)$, and its average is $9/2$.`
	},
	{
		id: 'comb-bank-subsets-five',
		number: -5,
		part: 'Practice bank',
		section: 'Archive-style drill',
		kit: 'combinatorics',
		topic: 'combinatorics/counting',
		title: 'Subsets of five points',
		blurb_md: 'Each point is either chosen or not.',
		icon: '2⁵',
		prompt_md: String.raw`How many subsets does a set with $5$ elements have?`,
		format: 'short_answer',
		answer: { type: 'number', value: 32, accept: ['32', '2^5'] },
		official_answer_md: '32',
		explanation_md: String.raw`For each of the five elements there are two independent choices, so the total is $2^5=32$.`
	}
];

export const topicKits: Record<string, TopicKit> = {
	analysis: {
		id: 'analysis',
		label: 'Analysis',
		bridge_prompt_md: 'What does it mean for a sequence to settle down in a metric space?',
		bridge_thread_md: 'Separate the Cauchy condition from the existence of a limit in the space.',
		bridge_content_md: String.raw`A sequence is Cauchy when its own terms become arbitrarily close. It converges when those terms approach a point that already belongs to the space. Completeness is the bridge between the two ideas.`,
		icon: '∫',
		angle_groups: [
			[1, 2, 3, 9, 28, 36],
			[12, 20, 21, 26]
		],
		true_false: {
			answer: true,
			thread_md: 'Start with the direction that always holds.',
			prompt_md: String.raw`If a sequence in a metric space converges, then it is Cauchy.`,
			clue_md: String.raw`Use the triangle inequality with the limit. If the tail is close to the limit, two tail terms are close to each other.`,
			support_md: String.raw`$d(x_n,x_m)\le d(x_n,x)+d(x,x_m)$; both terms on the right can be made small.`,
			concept_md: 'Convergent implies Cauchy',
			source_md: 'Rudin, *Principles of Mathematical Analysis*, Ch. 3',
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — convergence forces the tails to become close to each other.',
					refinement: null,
					guiding_question: 'Can you write the triangle inequality with the limit point?'
				},
				incorrect: {
					error_class: 'convergent-cauchy',
					validation: 'You are comparing convergence with the Cauchy condition.',
					refinement: 'A convergent sequence has a limit, and the triangle inequality makes its tails close.',
					guiding_question: 'What happens to $d(x_n,x_m)$ when both terms are near the limit?'
				}
			}
		},
		mcq: {
			thread_md: 'Name the missing hypothesis that turns Cauchy into convergent.',
			prompt_md: 'Which condition guarantees that every Cauchy sequence in a metric space converges?',
			clue_md: 'A Cauchy sequence always has a candidate limit in the completion. The question is whether that limit already belongs to the space.',
			support_md: 'A metric space is complete when every Cauchy sequence converges in it.',
			concept_md: 'Completeness',
			source_md: 'Rudin, *Principles of Mathematical Analysis*, Ch. 3',
			answer: 'a',
			options: [
				{
					id: 'a',
					text_md: 'The space is complete.',
					feedback: {
						error_class: null,
						validation: 'Yes — completeness is exactly the property that every Cauchy sequence has a limit in the space.',
						refinement: null,
						guiding_question: 'Which familiar spaces are complete?'
					}
				},
				{
					id: 'b',
					text_md: 'The sequence is bounded.',
					feedback: {
						error_class: 'bounded-only',
						validation: 'Boundedness controls size but not the Cauchy property.',
						refinement: 'A bounded sequence can oscillate forever without becoming Cauchy.',
						guiding_question: 'Can you build a bounded sequence whose terms stay a fixed distance apart?'
					}
				},
				{
					id: 'c',
					text_md: 'The sequence is monotone.',
					feedback: {
						error_class: 'monotone-only',
						validation: 'Monotonicity helps in ordered spaces but is not a metric-space hypothesis.',
						refinement: 'A metric space need not have an order at all.',
						guiding_question: 'Which property is stated purely in terms of the metric?'
					}
				},
				{
					id: 'd',
					text_md: 'The sequence has finite range.',
					feedback: {
						error_class: 'finite-range',
						validation: 'A finite-range sequence is eventually constant only after it settles.',
						refinement: 'Finite range is much stronger than needed and does not describe the general Cauchy case.',
						guiding_question: 'Does a Cauchy sequence have to repeat values?'
					}
				}
			],
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — completeness is the right hypothesis.',
					refinement: null,
					guiding_question: 'Where does the completion of a metric space enter?'
				},
				incorrect: {
					error_class: 'completeness-miss',
					validation: 'You are choosing a condition that controls the sequence rather than the ambient space.',
					refinement: 'The space must contain the limits of all its Cauchy sequences.',
					guiding_question: 'Is $\\mathbb Q$ complete with the usual metric?'
				}
			}
		},
		short_answer: {
			thread_md: 'A small concrete limit keeps the definitions grounded.',
			prompt_md: String.raw`In $\mathbb R$ with the usual metric, what is $\displaystyle \lim_{n\to\infty}\frac1n$?`,
			clue_md: 'For every positive tolerance, choose $n$ larger than the reciprocal of that tolerance.',
			support_md: String.raw`Given $\varepsilon>0$, take $n>1/\varepsilon$; then $|1/n-0|<\varepsilon$.`,
			concept_md: 'Limits in the real line',
			source_md: 'Rudin, *Principles of Mathematical Analysis*, Ch. 3',
			answer: { type: 'number', value: 0, accept: ['0', 'zero'] },
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — the reciprocal terms shrink toward zero.',
					refinement: null,
					guiding_question: 'What happens if you replace $n$ by $n^2$?'
				},
				incorrect: {
					error_class: 'reciprocal-limit',
					validation: 'You are locating the limit of the reciprocals.',
					refinement: 'As $n$ grows, $1/n$ becomes smaller than any positive bound.',
					guiding_question: 'For which $n$ is $1/n<0.01$?'
				}
			}
		},
		angles: [
			{
				id: 'completeness-gap',
				label_md: 'Real analysis: limits, continuity, and series',
				why_md:
					'These questions test whether a limiting process stays inside the space, or whether a series or integral has a finite limit.',
				source_md: 'Rudin, *Principles of Mathematical Analysis*, Ch. 3',
				guidance: {
					nudge_md: 'Decide whether the question is about a Cauchy tail, a series, an integral, or a limit of functions.',
					structure_md: 'A Cauchy sequence converges in a complete space. Series and integrals need their own convergence tests, and a pointwise limit may leave the class of functions.',
					example_md: String.raw`The decimal truncations are Cauchy in $\mathbb Q$ but have no limit there; the harmonic series diverges in $\mathbb R$.`
				},
				finish: {
					prompt_md: 'In a complete metric space, every Cauchy sequence does what?',
					kind: 'mcq',
					options: [
						{ id: 'a', text_md: 'Converges to a point of the space.' },
						{ id: 'b', text_md: 'Is eventually constant.' },
						{ id: 'c', text_md: 'Has finite range.' },
						{ id: 'd', text_md: 'Leaves the space.' }
					],
					answer: { type: 'choice', value: 'a' },
					explanation_md: 'Completeness is defined by the convergence of every Cauchy sequence.'
				}
			},
			{
				id: 'limits-under-integrals',
				label_md: 'Calculus, sequences, and ODEs',
				why_md:
					'These questions turn on a local computation: a derivative at a seam, a recurrence root, or a solution curve.',
				source_md: 'Stein & Shakarchi, *Real Analysis*, Ch. 2; Boyce & DiPrima, *Elementary Differential Equations*, Ch. 2',
				guidance: {
					nudge_md: 'Track the local behaviour: match derivatives at a seam, solve the characteristic equation, or use uniqueness for the ODE.',
					structure_md: 'Differentiability is a local matching condition; linear recurrences are solved by characteristic roots; ODE uniqueness is a local Lipschitz condition.',
					example_md: String.raw`The recurrence $a_{n+2}=5a_{n+1}-4a_n$ has characteristic roots $1$ and $4$.`
				},
				finish: {
					prompt_md: String.raw`What is $\displaystyle \lim_{n\to\infty}\int_0^1 n x^n\,dx$?`,
					kind: 'short_answer',
					answer: { type: 'number', value: 1, accept: ['1', 'one'] },
					explanation_md: String.raw`$\int_0^1 n x^n\,dx=n/(n+1)\to1$.`
				}
			}
		]
	},
	'analysis-geometry': {
		id: 'analysis-geometry',
		label: 'Complex, topology, and functional analysis',
		bridge_prompt_md: 'How do local singularities and global loop groups both constrain a space?',
		bridge_thread_md: 'Look for the local model before counting the global objects.',
		bridge_content_md: String.raw`Complex singularities are classified by local growth. Covering spaces are classified by subgroups of the fundamental group. In both cases, a small local picture controls a large collection of possibilities.`,
		icon: '◯',
		angle_groups: [
			[13, 30, 34, 39],
			[5, 33, 38, -1]
		],
		true_false: {
			answer: true,
			thread_md: 'Start with the strongest global theorem in complex analysis.',
			prompt_md: 'Every bounded entire function is constant.',
			clue_md: 'Use Liouville’s theorem. An entire function that is bounded on the whole plane cannot have a non-constant polynomial or exponential growth.',
			support_md: 'Liouville’s theorem: a bounded entire function is constant.',
			concept_md: 'Liouville’s theorem',
			source_md: 'Ahlfors, *Complex Analysis*, Ch. 4',
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — bounded entire functions cannot vary.',
					refinement: null,
					guiding_question: 'What happens to the maximum modulus on larger and larger discs?'
				},
				incorrect: {
					error_class: 'liouville-miss',
					validation: 'You are testing a global boundedness hypothesis.',
					refinement: 'A non-constant entire function such as $e^z$ is unbounded on the plane.',
					guiding_question: 'Can you name a bounded non-constant entire function?'
				}
			}
		},
		mcq: {
			thread_md: 'Name the objects that classify covering spaces.',
			prompt_md: 'For a path-connected, locally path-connected, semi-locally simply connected space $X$, path-connected covering spaces correspond to which objects?',
			clue_md: 'The classification theorem assigns to a cover the subgroup of loops in $X$ that lift to closed loops.',
			support_md: 'Path-connected covers of a nice space correspond to subgroups of $\\pi_1(X)$.',
			concept_md: 'Classification of covering spaces',
			source_md: 'Hatcher, *Algebraic Topology*, §1.3',
			answer: 'b',
			options: [
				{
					id: 'a',
					text_md: 'Conjugacy classes of elements of $\\pi_1(X)$.',
					feedback: {
						error_class: 'conjugacy-classes',
						validation: 'You are thinking of individual loops rather than the subgroup they generate.',
						refinement: 'The correspondence is with subgroups, not with conjugacy classes of elements.',
						guiding_question: 'What object records all sheets at once?'
					}
				},
				{
					id: 'b',
					text_md: 'Subgroups of $\\pi_1(X)$.',
					feedback: {
						error_class: null,
						validation: 'Yes — the classification is a subgroup correspondence.',
						refinement: null,
						guiding_question: 'Which subgroup gives the universal cover?'
					}
				},
				{
					id: 'c',
					text_md: 'Quotients of $\\pi_1(X)$.',
					feedback: {
						error_class: 'quotient-direction',
						validation: 'You have the right group but the opposite direction.',
						refinement: 'Covers correspond to subgroups, not quotients.',
						guiding_question: 'Which subgroup corresponds to the one-sheeted cover?'
					}
				},
				{
					id: 'd',
					text_md: 'Homomorphisms $\\pi_1(X)\\to\\mathbb Z$.',
					feedback: {
						error_class: 'single-homomorphism',
						validation: 'A single homomorphism is too small to capture all covers.',
						refinement: 'The theorem counts all subgroups of the fundamental group.',
						guiding_question: 'Can every subgroup be seen as a kernel of a map?'
					}
				}
			],
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — covers are counted by subgroups.',
					refinement: null,
					guiding_question: 'What subgroup corresponds to the universal cover?'
				},
				incorrect: {
					error_class: 'cover-correspondence',
					validation: 'You are choosing an object associated with the fundamental group.',
					refinement: 'The covering classification uses subgroups of the fundamental group.',
					guiding_question: 'Which subgroup gives the one-sheeted cover?'
				}
			}
		},
		short_answer: {
			thread_md: 'A small cyclic count prepares the cover count.',
			prompt_md: 'How many subgroups does $\\mathbb Z/6\\mathbb Z$ have?',
			clue_md: 'Subgroups of a cyclic group correspond to divisors of its order. List the positive divisors of $6$.',
			support_md: 'The divisors of $6$ are $1,2,3,6$, so there are four subgroups.',
			concept_md: 'Subgroups of a cyclic group',
			source_md: 'Dummit & Foote, *Abstract Algebra*, §2.3',
			answer: { type: 'number', value: 4, accept: ['4', 'four'] },
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — one subgroup for each divisor of $6$.',
					refinement: null,
					guiding_question: 'Can you list the subgroup generated by $2$?'
				},
				incorrect: {
					error_class: 'cyclic-subgroup-count',
					validation: 'You are counting subgroups of a cyclic group.',
					refinement: 'Each positive divisor of the group order gives exactly one subgroup.',
					guiding_question: 'What are the positive divisors of $6$?'
				}
			}
		},
		angles: [
			{
				id: 'singularity-spectrum',
				label_md: 'Complex analysis: singularities and rational maps',
				why_md:
					'The omitted values only matter after the singularity type is known. The first angle sorts the local behaviour.',
				source_md: 'Ahlfors, *Complex Analysis*, Ch. 4',
				guidance: {
					nudge_md: 'Sort the behaviour near the puncture into bounded, pole, and wild.',
					structure_md: 'A bounded holomorphic function on a punctured disc has a removable singularity. A pole grows without bound. An essential singularity is the remaining wild case.',
					example_md: String.raw`$1/z^3$ has a pole of order $3$ at $0$, while a constant map has a removable singularity.`
				},
				finish: {
					prompt_md: 'A holomorphic function on a punctured disc that is bounded near the puncture has which singularity?',
					kind: 'mcq',
					options: [
						{ id: 'a', text_md: 'A removable singularity' },
						{ id: 'b', text_md: 'A pole' },
						{ id: 'c', text_md: 'An essential singularity' },
						{ id: 'd', text_md: 'A branch point' }
					],
					answer: { type: 'choice', value: 'a' },
					explanation_md: 'Riemann’s removable-singularity theorem extends a bounded holomorphic function across the puncture.'
				}
			},
			{
				id: 'norm-and-operator',
				label_md: 'Functional analysis: norms and bounded operators',
				why_md:
					'Bounded operators and closed subspaces are controlled by the norm. The drills isolate the estimate before the global theorem.',
				source_md: 'Rudin, *Functional Analysis*, Ch. 1–2',
				guidance: {
					nudge_md: 'Write the norm estimate first, then ask whether it can be attained.',
					structure_md: 'A bounded linear functional is controlled by the supremum norm. An orthogonal complement is closed because it is an intersection of closed conditions.',
					example_md: 'The evaluation $f \\mapsto f(0)$ has norm $1$ on $C[0,1]$, attained by the constant function $1$.'
				},
				finish: {
					prompt_md: 'What is the operator norm of evaluation at $0$ on $C[0,1]$ with the supremum norm?',
					kind: 'short_answer',
					answer: { type: 'number', value: 1, accept: ['1', 'one'] },
					explanation_md: 'The estimate $|f(0)|\\le\\|f\\|_\\infty$ is sharp at the constant function $1$.'
				}
			}
		],
		extra_questions: analysisGeometryExtras
	},
	algebra: {
		id: 'algebra',
		label: 'Algebra and number theory',
		bridge_prompt_md: 'When does a local algebraic rule preserve a global structure?',
		bridge_thread_md: 'Check closure, then check the exceptional cases.',
		bridge_content_md: String.raw`Group homomorphisms are controlled by normal subgroups. Prime factorisation and closure under multiplication are controlled by identities and residue classes. The warmups isolate those two habits.`,
		icon: 'ℤ',
		angle_groups: [
			[6, 15, 37, 40],
			[4, 14, 18, 22, 23, 29]
		],
		true_false: {
			answer: true,
			thread_md: 'Start with the simplest structural theorem.',
			prompt_md: 'Every subgroup of a cyclic group is cyclic.',
			clue_md: 'Write the cyclic group as $\\langle g\\rangle$. A subgroup is generated by the smallest positive power of $g$ that it contains.',
			support_md: 'A subgroup of $\\langle g\\rangle$ has the form $\\langle g^k\\rangle$.',
			concept_md: 'Subgroups of cyclic groups',
			source_md: 'Gallian, *Contemporary Abstract Algebra*, Ch. 4',
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — the cyclic shape survives inside every subgroup.',
					refinement: null,
					guiding_question: 'Which power of the original generator produces the subgroup?'
				},
				incorrect: {
					error_class: 'cyclic-subgroup',
					validation: 'You are testing whether a subgroup of a cyclic group stays cyclic.',
					refinement: 'Every element of a subgroup of $\\langle g\\rangle$ is a power of $g$, so the subgroup is generated by one of those powers.',
					guiding_question: 'Can you find a subgroup of $\\mathbb Z/6\\mathbb Z$ that is not cyclic?'
				}
			}
		},
		mcq: {
			thread_md: 'Name the ring where unique factorisation survives.',
			prompt_md: 'Which of the following rings is a unique factorization domain?',
			clue_md: 'Look for a Euclidean norm. The Gaussian integers have a norm that supports division with remainder.',
			support_md: '$\\mathbb Z[i]$ is Euclidean with the norm $a^2+b^2$, so it is a UFD.',
			concept_md: 'Unique factorization domains',
			source_md: 'Dummit & Foote, *Abstract Algebra*, §8.3',
			answer: 'a',
			options: [
				{
					id: 'a',
					text_md: '$\\mathbb Z[i]$',
					feedback: {
						error_class: null,
						validation: 'Yes — the Gaussian integers are Euclidean and therefore a UFD.',
						refinement: null,
						guiding_question: 'What is the Euclidean norm on $\\mathbb Z[i]$?'
					}
				},
				{
					id: 'b',
					text_md: '$\\mathbb Z[\\sqrt{-5}]$',
					feedback: {
						error_class: 'non-ufd',
						validation: 'This ring has a classic breakdown of unique factorisation.',
						refinement: 'The element $6$ factors as $2\\cdot3$ and $(1+\\sqrt{-5})(1-\\sqrt{-5})$.',
						guiding_question: 'Are those two factorisations genuinely different?'
					}
				},
				{
					id: 'c',
					text_md: '$\\mathbb Z[2i]$',
					feedback: {
						error_class: 'subring-non-ufd',
						validation: 'This subring of $\\mathbb Q[i]$ is not integrally closed, so it is not a UFD.',
						refinement: 'The element $i$ is integral over $\\mathbb Z[2i]$ but does not belong to it.',
						guiding_question: 'Which subrings of $\\mathbb Q[i]$ are integrally closed?'
					}
				},
				{
					id: 'd',
					text_md: '$\\mathbb Z[2\\sqrt{-5}]$',
					feedback: {
						error_class: 'non-integrally-closed',
						validation: 'This subring is not integrally closed, so it is not a UFD.',
						refinement: 'The element $\\sqrt{-5}$ is integral over the ring but is not in it.',
						guiding_question: 'What does a UFD have to satisfy besides unique factorisation?'
					}
				}
			],
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — $\\mathbb Z[i]$ is the clean Euclidean example.',
					refinement: null,
					guiding_question: 'What is the norm of $3+4i$?'
				},
				incorrect: {
					error_class: 'ufd-choice',
					validation: 'You are choosing among rings with different factorisation behaviour.',
					refinement: 'A Euclidean norm is the quickest route to unique factorisation.',
					guiding_question: 'Which of these rings has a division algorithm?'
				}
			}
		},
		short_answer: {
			thread_md: 'Count homomorphisms by the image of a generator.',
			prompt_md: 'How many group homomorphisms are there from $\\mathbb Z/2\\mathbb Z$ to $\\mathbb Z/4\\mathbb Z$?',
			clue_md: 'A homomorphism is determined by the image of the generator $1$. That image must have order dividing $2$.',
			support_md: 'The elements of $\\mathbb Z/4\\mathbb Z$ with order dividing $2$ are $0$ and $2$.',
			concept_md: 'Homomorphisms from cyclic groups',
			source_md: 'Dummit & Foote, *Abstract Algebra*, §2.3',
			answer: { type: 'number', value: 2, accept: ['2', 'two'] },
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — the generator can map to $0$ or $2$.',
					refinement: null,
					guiding_question: 'What are the elements of order dividing $2$ in $\\mathbb Z/4\\mathbb Z$?'
				},
				incorrect: {
					error_class: 'cyclic-hom-count',
					validation: 'You are counting possible images of the generator.',
					refinement: 'The image must have order dividing the order of the source generator.',
					guiding_question: 'Which elements of $\\mathbb Z/4\\mathbb Z$ satisfy $2x=0$?'
				}
			}
		},
		angles: [
			{
				id: 'homomorphism-images',
				label_md: 'Groups, homomorphisms, and Galois actions',
				why_md:
					'Every homomorphism is determined by its kernel and the image of a generating set. Normal subgroups control the possible kernels.',
				source_md: 'Dummit & Foote, *Abstract Algebra*, §3.1',
				guidance: {
					nudge_md: 'List the normal subgroups of the source and the elements of the target with the right order.',
					structure_md: 'The kernel is normal, and the image is a subgroup of the target. The first isomorphism theorem ties their sizes together.',
					example_md: 'A map $S_7\\to A_8$ either kills $A_7$ or is injective on it.'
				},
				finish: {
					prompt_md: 'How many homomorphisms are there from $\\mathbb Z/2\\mathbb Z$ to $\\mathbb Z/4\\mathbb Z$?',
					kind: 'short_answer',
					answer: { type: 'number', value: 2, accept: ['2', 'two'] },
					explanation_md: 'The generator can map to $0$ or $2$.'
				}
			},
			{
				id: 'prime-factorisations',
				label_md: 'Rings, primes, and arithmetic',
				why_md:
					'Gaussian primes are detected by the norm. A rational prime can split, stay inert, or ramify.',
				source_md: 'Dummit & Foote, *Abstract Algebra*, §8.3',
				guidance: {
					nudge_md: 'Compute the norm of each Gaussian integer and compare it with ordinary primes.',
					structure_md: 'A Gaussian integer is prime exactly when its norm is an ordinary prime, up to a unit.',
					example_md: String.raw`$5=(2+i)(2-i)$ is not a Gaussian prime; $3+4i$ has norm $25$ and is also composite.`
				},
				finish: {
					prompt_md: 'Is $5$ a Gaussian prime?',
					kind: 'mcq',
					options: [
						{ id: 'a', text_md: 'Yes' },
						{ id: 'b', text_md: 'No, because $5=(2+i)(2-i)$' },
						{ id: 'c', text_md: 'Only after multiplying by $i$' },
						{ id: 'd', text_md: 'Only in $\\mathbb Z[\\sqrt5]$' }
					],
					answer: { type: 'choice', value: 'b' },
					explanation_md: String.raw`$5=(2+i)(2-i)$, and neither factor is a unit.`
				}
			}
		]
	},
	linear: {
		id: 'linear',
		label: 'Linear algebra',
		bridge_prompt_md: 'How much of a matrix is controlled by its rank and its minimal polynomial?',
		bridge_thread_md: 'Trace the image and the kernel before computing a determinant.',
		bridge_content_md: String.raw`Rank measures the size of the image. The minimal polynomial records the smallest polynomial relation a matrix satisfies. Both are invariant under a change of basis and give shortcuts to large computations.`,
		icon: 'A',
		angle_groups: [
			[8, 19, 25, 35],
			[11, 24, 32, -1]
		],
		true_false: {
			answer: true,
			thread_md: 'Start with the rank-one kernel.',
			prompt_md: 'A rank-$1$ $n\\times n$ matrix has determinant $0$ for $n\\ge2$.',
			clue_md: 'A rank-one matrix has a kernel of dimension $n-1$. A nonzero kernel means a zero eigenvalue.',
			support_md: 'The determinant is the product of the eigenvalues, and at least one eigenvalue is $0$.',
			concept_md: 'Rank and determinant',
			source_md: 'Strang, *Linear Algebra and Its Applications*, Ch. 5',
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — the large kernel forces a zero eigenvalue.',
					refinement: null,
					guiding_question: 'What is the dimension of the kernel of a rank-one matrix?'
				},
				incorrect: {
					error_class: 'rank-one-determinant',
					validation: 'You are connecting rank with the kernel.',
					refinement: 'A rank-one $n\\times n$ matrix has $n-1$ independent kernel directions.',
					guiding_question: 'Can a matrix with a nonzero kernel have nonzero determinant?'
				}
			}
		},
		mcq: {
			thread_md: 'Use the rank-one determinant formula on a small case.',
			prompt_md: 'If $A$ is a $2\\times2$ rank-one matrix with $\\operatorname{tr}(A)=3$, what is $\\det(A+I)$?',
			clue_md: 'For rank-one $A$, the eigenvalues are $0$ and $\\operatorname{tr}(A)$. Add $1$ to each eigenvalue.',
			support_md: '$\\det(A+I)=\\prod(\\lambda_i+1)=1\\cdot(1+\\operatorname{tr}A)$.',
			concept_md: 'Determinant shift',
			source_md: 'Strang, *Linear Algebra and Its Applications*, Ch. 5',
			answer: 'b',
			options: [
				{
					id: 'a',
					text_md: '$3$',
					feedback: {
						error_class: 'trace-only',
						validation: 'You are using the trace as the whole determinant.',
						refinement: 'The zero eigenvalue becomes $1$ after adding the identity.',
						guiding_question: 'What are the eigenvalues of $A+I$?'
					}
				},
				{
					id: 'b',
					text_md: '$4$',
					feedback: {
						error_class: null,
						validation: 'Yes — $1+\\operatorname{tr}(A)=4$.',
						refinement: null,
						guiding_question: 'What happens for a $3\\times3$ rank-one matrix?'
					}
				},
				{
					id: 'c',
					text_md: '$1$',
					feedback: {
						error_class: 'identity-only',
						validation: 'You are treating the matrix as if it were zero.',
						refinement: 'The nonzero eigenvalue contributes the trace to the shifted determinant.',
						guiding_question: 'Which eigenvalue survives in the trace?'
					}
				},
				{
					id: 'd',
					text_md: '$0$',
					feedback: {
						error_class: 'determinant-zero',
						validation: 'You are using the determinant of $A$, not of $A+I$.',
						refinement: 'Adding the identity removes the zero eigenvalue obstruction.',
						guiding_question: 'Is $A+I$ singular?'
					}
				}
			],
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — the shifted determinant is $1+\\operatorname{tr}(A)$.',
					refinement: null,
					guiding_question: 'Can you derive the formula from the eigenvalues?'
				},
				incorrect: {
					error_class: 'rank-one-shift',
					validation: 'You are combining the trace with the identity shift.',
					refinement: 'For rank-one $A$, the eigenvalues of $A+I$ are $1$ and $1+\\operatorname{tr}(A)$.',
					guiding_question: 'What are the eigenvalues of $A$?'
				}
			}
		},
		short_answer: {
			thread_md: 'Move the same formula to dimension three.',
			prompt_md: 'If $A$ is a $3\\times3$ rank-one matrix with $\\operatorname{tr}(A)=5$, what is $\\det(A+I)$?',
			clue_md: 'The eigenvalues of $A$ are $0,0,5$. Add $1$ to each and multiply.',
			support_md: 'The shifted eigenvalues are $1,1,6$, so the determinant is $6$.',
			concept_md: 'Rank-one determinants',
			source_md: 'Strang, *Linear Algebra and Its Applications*, Ch. 5',
			answer: { type: 'number', value: 6, accept: ['6', 'six'] },
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — the determinant is $1+\\operatorname{tr}(A)=6$.',
					refinement: null,
					guiding_question: 'What is the formula for general $n$?'
				},
				incorrect: {
					error_class: 'rank-one-dimension',
					validation: 'You are counting the zero eigenvalues correctly but shifting them.',
					refinement: 'Each zero eigenvalue contributes a factor of $1$ after adding the identity.',
					guiding_question: 'What are the eigenvalues of $A+I$?'
				}
			}
		},
		angles: [
			{
				id: 'rank-and-determinant',
				label_md: 'Eigenvalues, trace, and determinants',
				why_md:
					'Rank-one matrices have almost all eigenvalues zero. The trace supplies the only nonzero eigenvalue.',
				source_md: 'Strang, *Linear Algebra and Its Applications*, Ch. 5',
				guidance: {
					nudge_md: 'Write the eigenvalues of a rank-one matrix and then shift them by $1$.',
					structure_md: 'The determinant is the product of eigenvalues. For rank-one $A$, the eigenvalues are $0$ (with multiplicity $n-1$) and $\\operatorname{tr}(A)$.',
					example_md: 'For $n=2$ and $\\operatorname{tr}(A)=3$, the shifted eigenvalues are $1,4$.'
				},
				finish: {
					prompt_md: 'For a rank-one $n\\times n$ matrix $A$, what is $\\det(A+I)$?',
					kind: 'short_answer',
					answer: { type: 'text', value: '1+tr(A)', accept: ['1+tr(A)', 'tr(A)+1', '1 + trace(A)', 'trace(A)+1'] },
					explanation_md: 'The eigenvalues of $A+I$ are $1$ with multiplicity $n-1$ and $1+\\operatorname{tr}(A)$.'
				}
			},
			{
				id: 'minimal-polynomials',
				label_md: 'Polynomial and abstract vector spaces',
				why_md:
					'An identity in the upper-right corner can lengthen the largest Jordan block for each eigenvalue by one.',
				source_md: 'Horn & Johnson, *Matrix Analysis*, Ch. 3',
				guidance: {
					nudge_md: 'Compare the largest Jordan block for $A$ with the corresponding block in the $2\\times2$ block matrix.',
					structure_md: 'The minimal polynomial records the largest Jordan block size for each eigenvalue. The upper-right identity connects two copies.',
					example_md: 'If $A$ has minimal polynomial $(x-\\lambda)^n$, the block matrix has minimal polynomial $(x-\\lambda)^{n+1}$.'
				},
				finish: {
					prompt_md: 'How does the exponent of $(x-\\lambda_i)$ change when passing to $\\begin{pmatrix}A&I\\0&A\\end{pmatrix}$?',
					kind: 'mcq',
					options: [
						{ id: 'a', text_md: 'It stays the same.' },
						{ id: 'b', text_md: 'It is multiplied by $2$.' },
						{ id: 'c', text_md: 'It increases by $1$.' },
						{ id: 'd', text_md: 'It becomes $1$.' }
					],
					answer: { type: 'choice', value: 'c' },
					explanation_md: 'The upper-right identity increases the largest Jordan block size by one.'
				}
			}
		],
		extra_questions: linearExtras
	},
	combinatorics: {
		id: 'combinatorics',
		label: 'Combinatorics and probability',
		bridge_prompt_md: 'When does a constraint collapse a large counting problem into a small case split?',
		bridge_thread_md: 'Fix the forced digit or block, then count the remaining choices.',
		bridge_content_md: String.raw`Divisibility constraints often force the last digit. Consecutive-block constraints collapse each colour to one object. In both cases, the art is to choose the right forced feature first.`,
		icon: '!',
		angle_groups: [
			[10, 27, -1, -2],
			[7, 16, -3, -4]
		],
		true_false: {
			answer: true,
			thread_md: 'Start with the limiting probability of a derangement.',
			prompt_md: 'The probability that a uniformly random permutation of $n$ objects fixes no point tends to $1/e$.',
			clue_md: 'Use inclusion–exclusion. The probability is the alternating sum $\\sum_{k=0}^n(-1)^k/k!$.',
			support_md: 'The alternating sum tends to $e^{-1}$.',
			concept_md: 'Derangements',
			source_md: 'Stanley, *Enumerative Combinatorics*, Vol. 1, Ch. 2',
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — the derangement probability tends to $e^{-1}$.',
					refinement: null,
					guiding_question: 'What is the first few-term approximation to $e^{-1}$?'
				},
				incorrect: {
					error_class: 'derangement-limit',
					validation: 'You are comparing the derangement count with all permutations.',
					refinement: 'Inclusion–exclusion gives the alternating exponential series.',
					guiding_question: 'What is the probability that a random permutation fixes a specified point?'
				}
			}
		},
		mcq: {
			thread_md: 'Count a divisibility constraint with a forced last digit.',
			prompt_md: 'How many $4$-digit numbers divisible by $5$ can be formed from the digits $2,3,5,7$, with repetition allowed?',
			clue_md: 'A number divisible by $5$ must end in $5$. The first three digits can be any of the four digits.',
			support_md: '$1$ choice for the last digit and $4^3$ choices for the first three.',
			concept_md: 'Counting with a forced digit',
			source_md: 'Stanley, *Enumerative Combinatorics*, Vol. 1, Ch. 1',
			answer: 'a',
			options: [
				{
					id: 'a',
					text_md: '$64$',
					feedback: {
						error_class: null,
						validation: 'Yes — $4^3=64$.',
						refinement: null,
						guiding_question: 'What changes if the number must be divisible by $15$?'
					}
				},
				{
					id: 'b',
					text_md: '$21$',
					feedback: {
						error_class: 'divisibility-15',
						validation: 'You are using the additional divisibility-by-$3$ condition.',
						refinement: 'Divisibility by $5$ alone only forces the last digit.',
						guiding_question: 'Which digit is forced by divisibility by $5$?'
					}
				},
				{
					id: 'c',
					text_md: '$256$',
					feedback: {
						error_class: 'no-constraint',
						validation: 'You are ignoring the divisibility condition.',
						refinement: 'Only one of the four possible last digits is allowed.',
						guiding_question: 'How many choices does the last digit have?'
					}
				},
				{
					id: 'd',
					text_md: '$16$',
					feedback: {
						error_class: 'last-two-only',
						validation: 'You are constraining fewer positions than the problem allows.',
						refinement: 'The first three digits are still free.',
						guiding_question: 'How many free digits remain after fixing the last one?'
					}
				}
			],
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — fix the last digit and count the rest.',
					refinement: null,
					guiding_question: 'What if the digits cannot repeat?'
				},
				incorrect: {
					error_class: 'divisibility-count',
					validation: 'You are applying a divisibility condition to the digits.',
					refinement: 'Divisibility by $5$ fixes the final digit; the other positions stay free.',
					guiding_question: 'Which final digit makes the number divisible by $5$?'
				}
			}
		},
		short_answer: {
			thread_md: 'Choose occupied boxes instead of ordering balls.',
			prompt_md: 'In how many ways can $3$ identical balls be placed in $5$ boxes so that each box contains at most one ball?',
			clue_md: 'The balls are identical, so only the set of occupied boxes matters. Choose three boxes from five.',
			support_md: '$\\binom{5}{3}=10$.',
			concept_md: 'Choosing positions',
			source_md: 'Stanley, *Enumerative Combinatorics*, Vol. 1, Ch. 1',
			answer: { type: 'number', value: 10, accept: ['10', 'C(5,3)', 'binom(5,3)'] },
			feedback: {
				correct: {
					error_class: null,
					validation: 'Yes — choose three of the five boxes.',
					refinement: null,
					guiding_question: 'What if the balls were distinct?'
				},
				incorrect: {
					error_class: 'identical-balls',
					validation: 'You are treating the identical balls as if their order mattered.',
					refinement: 'Only the occupied set of boxes matters.',
					guiding_question: 'How many ways are there to choose three boxes from five?'
				}
			}
		},
		angles: [
			{
				id: 'constrained-counting',
				label_md: 'Counting with constraints',
				why_md:
					'Most counting errors come from counting arrangements that the constraint already rules out. Fix the forced feature or the block structure first.',
				source_md: 'Stanley, *Enumerative Combinatorics*, Vol. 1, Ch. 1',
				guidance: {
					nudge_md: 'Ask which digit, box, or block is forced before counting the remaining choices.',
					structure_md: 'A divisibility condition fixes the last digit; a capacity condition chooses occupied boxes; a consecutive-colour condition collapses each colour to one block.',
					example_md: 'For a multiple of $5$, the last digit is $5$; for three balls in five boxes, choose the three occupied boxes.'
				},
				finish: {
					prompt_md: 'How many $4$-digit multiples of $5$ use only the digits $2,3,5,7$, with repetition?',
					kind: 'short_answer',
					answer: { type: 'number', value: 64, accept: ['64'] },
					explanation_md: '$1\\cdot4^3=64$.'
				}
			},
			{
				id: 'probability-limits',
				label_md: 'Permutations, averages, and probability',
				why_md:
					'Inclusion–exclusion turns a fixed-point avoidance condition into an alternating sum. The limit is an exponential.',
				source_md: 'Stanley, *Enumerative Combinatorics*, Vol. 1, Ch. 2',
				guidance: {
					nudge_md: 'Count permutations that avoid a specified set of fixed points.',
					structure_md: 'Use inclusion–exclusion over the events that a given point is fixed. The sum becomes $\\sum(-1)^k/k!$.',
					example_md: String.raw`For $n=3$, the derangement probability is $2/6=1/3$.`
				},
				finish: {
					prompt_md: 'What is $\\displaystyle \\lim_{n\\to\\infty}p_n$ for the derangement probability?',
					kind: 'mcq',
					options: [
						{ id: 'a', text_md: '$0$' },
						{ id: 'b', text_md: '$1$' },
						{ id: 'c', text_md: '$e^{-1}$' },
						{ id: 'd', text_md: '$1/2$' }
					],
					answer: { type: 'choice', value: 'c' },
					explanation_md: 'The inclusion–exclusion sum tends to $e^{-1}$.'
				}
			}
		],
		extra_questions: combinatoricsExtras
	}
};
