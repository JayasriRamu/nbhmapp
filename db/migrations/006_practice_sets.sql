PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS practice_sets (
	id TEXT PRIMARY KEY,
	title TEXT NOT NULL,
	question_ids_json TEXT NOT NULL DEFAULT '[]',
	filters_json TEXT NOT NULL DEFAULT '{}',
	mix_mode TEXT NOT NULL,
	created_at TEXT NOT NULL,
	updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS practice_sets_updated_idx
	ON practice_sets (updated_at);
