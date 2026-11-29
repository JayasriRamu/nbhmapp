# nbhm_verify

Lean 4 + mathlib proof for the finite-group core of **NBHM 2025, Question 31**.

Build with the project toolchain:

```bash
export PATH="$HOME/.elan/bin:$PATH"
lake env lean NbhmVerify/CoveringSpaces.lean
```

Or from the app root:

```bash
bun run verify:lean
```

The main theorem, `NbhmVerify.nbhm2025_q31_subgroup_count`, proves that
`ℤ/6ℤ` has exactly four subgroups. The file also proves uniqueness of the
order-2, order-3, index-2, and index-3 subgroups used by the related practice
questions.

`#print axioms` reports only:

```text
propext, Classical.choice, Quot.sound
```

`sorryAx` is absent. The classification of covering spaces by subgroups of the
fundamental group is **not** formalised here; it is cited from Hatcher,
*Algebraic Topology*, §1.3, Theorem 1.38.

Toolchain: `leanprover/lean4:v4.35.0` · mathlib `v4.35.0`.
