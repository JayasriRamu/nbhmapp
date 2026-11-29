import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDb } from '../src/lib/server/db';
import { ROOT } from './content';

const dir = join(ROOT, 'db', 'migrations');
const files = readdirSync(dir)
	.filter((name) => name.endsWith('.sql'))
	.sort();

if (files.length === 0) {
	console.error('No migrations found.');
	process.exit(1);
}

const db = getDb();

for (const file of files) {
	const sql = readFileSync(join(dir, file), 'utf8');
	await db.executeMultiple(sql);
	console.log(`applied ${file}`);
}

console.log('Database is up to date.');
