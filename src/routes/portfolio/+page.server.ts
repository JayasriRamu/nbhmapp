import { getPortfolio } from '#lib/server/store';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { entries: await getPortfolio() };
};
