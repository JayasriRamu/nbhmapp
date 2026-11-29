export const archiveHints: Record<string, string> = {
	'nbhm-2025-q01-function-metric-cauchy':
		'Compare the area between two spikes. Then identify the pointwise limit and ask whether that limit is continuous on the closed interval.',
	'nbhm-2025-q02-integral-limit':
		'Substitute $u=x^n$ or expand near $x=1$. The mass concentrates at the endpoint, so track the factor in front of the spike.',
	'nbhm-2025-q03-loglog-series':
		'Rewrite the term as $n^{-1}(\\log n)^{-1/k}$. Compare it with the logarithmic $p$-series after the substitution $t=\\log n$.',
	'nbhm-2025-q04-gaussian-primes':
		'Compute the norm $a^2+b^2$ of each Gaussian integer. A Gaussian integer is prime exactly when its norm is an ordinary prime, up to a unit.',
	'nbhm-2025-q05-norm-unit-balls':
		'Use central symmetry and convexity. A norm ball is always centrally symmetric, so one of the four shapes cannot occur.',
	'nbhm-2025-q06-s11-order-eleven':
		'Count the $11$-cycles in $S_{11}$ and divide by the number of generators of a cyclic group of order $11$.',
	'nbhm-2025-q07-derangement-limit':
		'Use inclusion–exclusion over the fixed points. The probability becomes an alternating sum whose limit is a familiar exponential.',
	'nbhm-2025-q08-rank-one-determinant':
		'A rank-one matrix has eigenvalue $0$ with large multiplicity and one remaining eigenvalue equal to the trace. Shift every eigenvalue by $1$.',
	'nbhm-2025-q09-function-space-metrics':
		'Check boundedness first, then test closedness using uniform and averaged limits. Compare the two suprema before deciding (b).',
	'nbhm-2025-q10-four-digit-divisible-fifteen':
		'The last digit must be $5$. Count ordered triples of the first three digits whose sum is $1$ modulo $3$.',
	'nbhm-2025-q11-polynomial-basis-degrees':
		'A basis of $P_4$ has five polynomials, and at least one must have degree $4$. Try each possible number of distinct degrees.',
	'nbhm-2025-q12-piecewise-twice-differentiable':
		'Impose continuity, then equality of first derivatives, then equality of second derivatives at the seam $x=1$.',
	'nbhm-2025-q13-entire-gradient':
		'Integrate $u_x$ and $u_y$ to recover $u$. Use the Cauchy–Riemann equations to recover $v$, then evaluate at $z=2$.',
	'nbhm-2025-q14-sums-of-squares':
		'Use the two-square and four-square identities. For three squares, look for a small counterexample to closure.',
	'nbhm-2025-q15-homomorphisms-s7-a8':
		'The kernel is normal in $S_7$. The only proper nontrivial normal subgroup is $A_7$; count the elements of order dividing $2$ in $A_8$.',
	'nbhm-2025-q16-repeated-averages':
		'The final term is a binomial-weighted sum of the original sequence. Use the binomial theorem with weights $1$ and $2$.',
	'nbhm-2025-q17-invertible-two-by-two':
		'Count all $4^4$ matrices, then subtract the singular ones by counting solutions of $ad=bc$.',
	'nbhm-2025-q18-divisibility-triples':
		'Bound the quotient from above, then reduce to small values of $x$. Test the remaining triples systematically.',
	'nbhm-2025-q19-trace-left-multiplication':
		'Use the matrix units $E_{ij}$. The diagonal coefficient of $T(E_{ij})$ is $a_{ii}$, so sum over the column index.',
	'nbhm-2025-q20-recurrence-closed-form':
		'Solve the characteristic equation $r^2-5r+4=0$, then match the two initial values.',
	'nbhm-2025-q22-arithmetic-progressions':
		'For (a), look for primes where $p-1,p+1,p+2$ have many distinct prime factors. For (b), use the sieve for almost-primes in progressions.',
	'nbhm-2025-q23-subrings':
		'Look for a subring of $\\mathbb Q[i]$ that is not a UFD, and a subring of $\\mathbb Q$ with two inverted primes.',
	'nbhm-2025-q24-vector-space-subsets':
		'A vector space structure can be transported to a finite set. For (b), try scalar multiplication by powers.',
	'nbhm-2025-q25-matrix-exponential':
		'The eigenvalues of $A$ lie in $2\\pi i\\mathbb Z$. Rule out nontrivial Jordan blocks, then test trace examples.',
	'nbhm-2025-q26-ode-cardinality':
		'The system is autonomous. Uniqueness prevents a nonconstant solution from returning to the same value at two different times.',
	'nbhm-2025-q27-balls-in-boxes':
		'Collapse each colour to one block. Arrange five distinct blocks together with the ten empty boxes.',
	'nbhm-2025-q28-harmonic-fractional-part':
		'Write the fractional part as $n/j$ minus its floor. Use the divisor-sum estimate and the harmonic limit.',
	'nbhm-2025-q29-modular-divisibility':
		'Reduce $q$ modulo $p$. Since $x^3=1$ and $x\\ne1$, simplify $q$ and read off a congruence on $n$.',
	'nbhm-2025-q30-minimum-modulus':
		'If $f(a)\\ne0$, apply the maximum modulus principle to $1/f$ on a small disc.',
	'nbhm-2025-q32-minimal-polynomial-block':
		'Look at the largest Jordan block for each eigenvalue. The upper-right identity increases its size by one.',
	'nbhm-2025-q33-l2-orthogonal-complement':
		'Test a function against all even powers. Its even part has all moments zero, so that part vanishes.',
	'nbhm-2025-q35-skew-determinant':
		'$A-A^T$ is skew-symmetric. Its determinant is a Pfaffian square; in dimension four, realize every $c^4$.',
	'nbhm-2025-q36-a-e-continuity':
		'A dense null set can destroy continuity. Try a function that is discontinuous on a dense set.',
	'nbhm-2025-q37-galois-extensions':
		'A tower of Galois groups is an extension, not automatically a direct product. A quotient of an absolute Galois group is profinite.',
	'nbhm-2025-q38-banach-space':
		'In infinite dimensions, unconditional convergence does not imply absolute convergence. The closed-subspace condition characterizes finite dimension.',
	'nbhm-2025-q39-rational-maps':
		'Use a Möbius map sending the two corner points of the lens to $0$ and $\\infty$. For (b), put a pole outside the disc.',
	'nbhm-2025-q40-circle-group':
		'Compare torsion in $G$ and $\\mathbb Q/\\mathbb Z$. For (b), use the formula for the real part of a product of rational points.'
};
