import { json } from '@sveltejs/kit';
import { countProblems } from '#lib/server/store';

export async function GET() {
	try {
		const problems = await countProblems();
		return json({ ok: true, problems });
	} catch (err) {
		return json({ ok: false, reason: (err as Error).message }, { status: 503 });
	}
}
