PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS paper_sessions (
	id TEXT PRIMARY KEY,
	paper_id TEXT NOT NULL,
	status TEXT NOT NULL DEFAULT 'active',
	started_at TEXT NOT NULL,
	expires_at TEXT NOT NULL,
	submitted_at TEXT,
	answers_json TEXT NOT NULL DEFAULT '{}',
	score_json TEXT
);

CREATE INDEX IF NOT EXISTS paper_sessions_paper_idx
	ON paper_sessions (paper_id, status);

CREATE INDEX IF NOT EXISTS paper_sessions_submitted_idx
	ON paper_sessions (submitted_at);
