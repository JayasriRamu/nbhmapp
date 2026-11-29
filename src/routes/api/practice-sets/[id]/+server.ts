import { error, json } from '@sveltejs/kit';
import { deleteCustomPracticeSet } from '#lib/server/practice-set-store';

export async function DELETE({ params }) {
	const deleted = await deleteCustomPracticeSet(params.id);
	if (!deleted) error(404, 'That practice set was not found.');
	return json({ deleted: true });
}
