import { error, json } from '@sveltejs/kit';
import { getProblemWithProgress } from '#lib/server/store';
import { createProofSubmission, PROOF_MAX_BYTES } from '#lib/server/proofs';

export async function POST({ request }) {
	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		error(400, 'Expected a proof upload');
	}

	const problemId = String(form.get('problemId') ?? '');
	const levelNumber = Number(form.get('level') ?? 0);
	const file = form.get('file');
	const note = String(form.get('note') ?? '');

	if (!problemId) error(400, 'Missing problemId');
	if (!Number.isInteger(levelNumber) || levelNumber !== 4) error(400, 'Proofs belong to level 4');
	if (!(file instanceof File)) error(400, 'Missing proof file');
	if (file.size > PROOF_MAX_BYTES) error(413, 'Proof must be smaller than 10 MB');

	const problem = await getProblemWithProgress(problemId);
	if (!problem) error(404, 'Problem not found');

	const progress = problem.progress.find((entry) => entry.level === levelNumber);
	if (progress?.status === 'locked') error(403, 'That level is still locked');

	const level = problem.levels.find((entry) => entry.level === levelNumber);
	if (!level || level.level !== 4 || level.kind !== 'proof') {
		error(400, 'This problem does not ask for a proof upload');
	}

	let proof;
	try {
		proof = await createProofSubmission(`${problemId}:4`, problemId, file, note);
	} catch (err) {
		error(400, (err as Error).message);
	}

	return json({
		proof,
		review: {
			rubric_md: level.answer.rubric_md,
			key_md: level.answer.key_md,
			lean_theorem: level.answer.lean_theorem ?? problem.meta.verification?.theorem,
			lean_statement_md:
				level.answer.lean_statement_md ?? problem.meta.verification?.statement_md
		}
	});
}
