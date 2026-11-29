import { randomUUID } from 'node:crypto';
import {
	buildPracticeSetNavigation,
	isPracticeMixMode,
	normalizePracticeFilters,
	type CustomPracticeSetRecord,
	type PracticeFilters,
	type PracticeMixMode,
	type PracticePoolQuestion,
	type PracticeSetNavigation
} from '#lib/practice-pool';
import { getDb } from './db';
import { getPracticePool } from './practice-pool';

type PracticeSetRow = {
	id: string;
	title: string;
	question_ids_json: string;
	filters_json: string;
	mix_mode: string;
	created_at: string;
	updated_at: string;
};

function parseStringArray(value: string | null | undefined): string[] {
	if (!value) return [];
	try {
		const parsed = JSON.parse(value) as unknown;
		return Array.isArray(parsed)
			? parsed.filter((entry): entry is string => typeof entry === 'string')
			: [];
	} catch {
		return [];
	}
}

function rowToRecord(row: PracticeSetRow): CustomPracticeSetRecord | null {
	const filters = normalizePracticeFilters(
		(() => {
			try {
				return JSON.parse(row.filters_json) as unknown;
			} catch {
				return null;
			}
		})()
	);
	if (!filters || !isPracticeMixMode(row.mix_mode)) return null;
	return {
		id: String(row.id),
		title: String(row.title),
		questionIds: parseStringArray(row.question_ids_json),
		filters,
		mixMode: row.mix_mode,
		createdAt: String(row.created_at),
		updatedAt: String(row.updated_at)
	};
}

export async function listCustomPracticeSets(): Promise<CustomPracticeSetRecord[]> {
	const db = getDb();
	const result = await db.execute(
		'SELECT * FROM practice_sets ORDER BY updated_at DESC, created_at DESC'
	);
	return result.rows
		.map((row) => rowToRecord(row as unknown as PracticeSetRow))
		.filter((record): record is CustomPracticeSetRecord => Boolean(record));
}

export async function getCustomPracticeSet(id: string): Promise<CustomPracticeSetRecord | null> {
	const db = getDb();
	const result = await db.execute({
		sql: 'SELECT * FROM practice_sets WHERE id = ?',
		args: [id]
	});
	if (result.rows.length === 0) return null;
	return rowToRecord(result.rows[0] as unknown as PracticeSetRow);
}

export async function saveCustomPracticeSet(input: {
	title: string;
	questionIds: string[];
	filters: PracticeFilters;
	mixMode: PracticeMixMode;
}): Promise<CustomPracticeSetRecord> {
	const db = getDb();
	const now = new Date().toISOString();
	const id = randomUUID();
	const title = input.title.trim().slice(0, 80) || `Custom practice · ${now.slice(0, 10)}`;
	await db.execute({
		sql: `
			INSERT INTO practice_sets (
				id, title, question_ids_json, filters_json, mix_mode, created_at, updated_at
			) VALUES (?, ?, ?, ?, ?, ?, ?)
		`,
		args: [
			id,
			title,
			JSON.stringify(input.questionIds),
			JSON.stringify(input.filters),
			input.mixMode,
			now,
			now
		]
	});
	return {
		id,
		title,
		questionIds: input.questionIds,
		filters: input.filters,
		mixMode: input.mixMode,
		createdAt: now,
		updatedAt: now
	};
}

export async function deleteCustomPracticeSet(id: string): Promise<boolean> {
	const db = getDb();
	const result = await db.execute({
		sql: 'DELETE FROM practice_sets WHERE id = ?',
		args: [id]
	});
	return result.rowsAffected > 0;
}

export async function getPracticeSetQuestions(
	set: CustomPracticeSetRecord
): Promise<PracticePoolQuestion[]> {
	const pool = await getPracticePool();
	const byId = new Map(pool.map((question) => [question.problemId, question]));
	return set.questionIds
		.map((id) => byId.get(id))
		.filter((question): question is PracticePoolQuestion => Boolean(question));
}

export async function getPracticeSetNavigation(
	setId: string,
	problemId: string
): Promise<PracticeSetNavigation | null> {
	const set = await getCustomPracticeSet(setId);
	if (!set) return null;
	const questions = await getPracticeSetQuestions(set);
	return buildPracticeSetNavigation(set.id, set.title, questions, problemId);
}
