import { error, json } from '@sveltejs/kit';
import { getLevelById, recordAttempt } from '#lib/server/store';
import { getProofSubmission, markProofSelfChecked } from '#lib/server/proofs';

export async function POST({ params, request }) {
	let body: { selfCheck?: boolean };
	try {
		body = await request.json();
	} catch {
		error(400, 'Expected a JSON body');
	}

	if (body.selfCheck !== true) {
		error(400, 'A proof can only be marked checkable after an explicit self-check');
	}

	const proof = await getProofSubmission(params.id);
	if (!proof) error(404, 'Proof not found');

	const level = await getLevelById(proof.levelId);
	if (!level || level.level !== 4 || level.kind !== 'proof') {
		error(409, 'That proof is not attached to a proof level');
	}

	const checked = await markProofSelfChecked(proof.id);
	if (!checked) error(500, 'The proof could not be marked as checked');

	const result = await recordAttempt(proof.levelId, {
		proofId: proof.id,
		proofSelfChecked: true
	});
	if (!result) error(500, 'The proof level could not be recorded');

	return json(result);
}
