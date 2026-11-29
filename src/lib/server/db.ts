import { createClient, type Client } from '@libsql/client';

let client: Client | undefined;

/**
 * One client per process. In development this points at a local libSQL file;
 * in production set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.
 */
export function getDb(): Client {
	if (!client) {
		const url = process.env.TURSO_DATABASE_URL ?? 'file:local.db';
		const authToken = process.env.TURSO_AUTH_TOKEN;
		client = createClient({
			url,
			...(authToken ? { authToken } : {})
		});
	}
	return client;
}
