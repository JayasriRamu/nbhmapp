PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS practice_runs (
	id TEXT PRIMARY KEY,
	set_id TEXT NOT NULL,
	set_title TEXT NOT NULL,
	question_ids_json TEXT NOT NULL DEFAULT '[]',
	include_warmups INTEGER NOT NULL DEFAULT 0,
	duration_minutes INTEGER NOT NULL,
	status TEXT NOT NULL DEFAULT 'active',
	started_at TEXT NOT NULL,
	expires_at TEXT NOT NULL,
	submitted_at TEXT,
	answers_json TEXT NOT NULL DEFAULT '{}',
	result_json TEXT
);

CREATE INDEX IF NOT EXISTS practice_runs_set_idx
	ON practice_runs (set_id, status);

CREATE INDEX IF NOT EXISTS practice_runs_submitted_idx
	ON practice_runs (submitted_at);
