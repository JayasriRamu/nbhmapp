import { createHash, randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ProofSubmission } from '#lib/types';
import { getDb } from './db';

export const PROOF_MAX_BYTES = 10 * 1024 * 1024;
export const PROOF_ACCEPTS = ['application/pdf', 'image/png', 'image/jpeg'];
export const PROOF_ACCEPT_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];

function proofDir(): string {
	if (process.env.PROOF_DIR) return process.env.PROOF_DIR;
	// Vercel's project filesystem is read-only. /tmp keeps the upload usable
	// for the current function instance, though it is not durable storage.
	if (process.env.VERCEL) return join(tmpdir(), 'nbhm-proofs');
	return join(process.cwd(), 'data', 'proofs');
}

function isAccepted(file: File): boolean {
	if (PROOF_ACCEPTS.includes(file.type)) return true;
	const name = file.name.toLowerCase();
	return PROOF_ACCEPT_EXTENSIONS.some((extension) => name.endsWith(extension));
}

function extensionFor(file: File): string {
	const name = file.name.toLowerCase();
	const match = PROOF_ACCEPT_EXTENSIONS.find((extension) => name.endsWith(extension));
	if (match) return match;
	switch (file.type) {
		case 'application/pdf':
			return '.pdf';
		case 'image/png':
			return '.png';
		case 'image/jpeg':
			return '.jpg';
		default:
			return '.bin';
	}
}

function mimeFor(file: File): string {
	if (PROOF_ACCEPTS.includes(file.type)) return file.type;
	const extension = extensionFor(file);
	if (extension === '.pdf') return 'application/pdf';
	if (extension === '.png') return 'image/png';
	return 'image/jpeg';
}

type ProofRow = {
	id: string;
	level_id: string;
	problem_id: string;
	original_name: string;
	mime: string;
	bytes: number;
	sha256: string;
	learner_note: string;
	status: string;
	created_at: string;
	reviewed_at: string | null;
};

function toProof(row: ProofRow): ProofSubmission {
	return {
		id: String(row.id),
		levelId: String(row.level_id),
		problemId: String(row.problem_id),
		originalName: String(row.original_name),
		mime: String(row.mime),
		bytes: Number(row.bytes),
		sha256: String(row.sha256),
		learnerNote: String(row.learner_note ?? ''),
		status: row.status === 'self_checked' ? 'self_checked' : 'submitted',
		createdAt: String(row.created_at),
		reviewedAt: row.reviewed_at ? String(row.reviewed_at) : null
	};
}

export async function createProofSubmission(
	levelId: string,
	problemId: string,
	file: File,
	learnerNote: string
): Promise<ProofSubmission> {
	if (!isAccepted(file)) {
		throw new Error('Proof must be a PDF, PNG, or JPEG.');
	}
	if (file.size <= 0 || file.size > PROOF_MAX_BYTES) {
		throw new Error('Proof must be smaller than 10 MB.');
	}

	const id = randomUUID();
	const extension = extensionFor(file);
	const directory = proofDir();
	await mkdir(directory, { recursive: true });
	const filePath = join(directory, `${id}${extension}`);
	const bytes = new Uint8Array(await file.arrayBuffer());
	const sha256 = createHash('sha256').update(bytes).digest('hex');
	await writeFile(filePath, bytes);

	const db = getDb();
	await db.execute({
		sql: `
			INSERT INTO proof_submissions (
				id, level_id, problem_id, file_path, original_name, mime, bytes, sha256, learner_note
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
		`,
		args: [
			id,
			levelId,
			problemId,
			filePath,
			file.name || `proof${extension}`,
			mimeFor(file),
			bytes.byteLength,
			sha256,
			learnerNote.slice(0, 4000)
		]
	});

	const row = await db.execute({
		sql: 'SELECT * FROM proof_submissions WHERE id = ?',
		args: [id]
	});
	return toProof(row.rows[0] as unknown as ProofRow);
}

export async function getProofSubmission(id: string): Promise<ProofSubmission | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT * FROM proof_submissions WHERE id = ?',
		args: [id]
	});
	if (result.rows.length === 0) return null;
	return toProof(result.rows[0] as unknown as ProofRow);
}

export async function markProofSelfChecked(id: string): Promise<ProofSubmission | null> {
	const db = getDb();
	await db.execute({
		sql: `
			UPDATE proof_submissions
			SET status = 'self_checked', reviewed_at = COALESCE(reviewed_at, datetime('now'))
			WHERE id = ?
		`,
		args: [id]
	});
	return getProofSubmission(id);
}

export async function proofForLevel(
	id: string,
	levelId: string
): Promise<ProofSubmission | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT * FROM proof_submissions WHERE id = ? AND level_id = ?',
		args: [id, levelId]
	});
	if (result.rows.length === 0) return null;
	return toProof(result.rows[0] as unknown as ProofRow);
}

/**
 * A reset clears the whole proof workspace, including files whose database
 * rows have already gone. Tests point PROOF_DIR at a temporary directory.
 */
export async function deleteStoredProofFiles(): Promise<void> {
	await rm(proofDir(), { recursive: true, force: true });
}
