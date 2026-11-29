PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS proof_submissions (
	id TEXT PRIMARY KEY,
	level_id TEXT NOT NULL REFERENCES ladder_levels(id) ON DELETE CASCADE,
	problem_id TEXT NOT NULL,
	file_path TEXT NOT NULL,
	original_name TEXT NOT NULL,
	mime TEXT NOT NULL,
	bytes INTEGER NOT NULL,
	sha256 TEXT NOT NULL,
	learner_note TEXT NOT NULL DEFAULT '',
	status TEXT NOT NULL DEFAULT 'submitted',
	reviewer_note TEXT NOT NULL DEFAULT '',
	created_at TEXT NOT NULL DEFAULT (datetime('now')),
	reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS proof_submissions_level_idx
	ON proof_submissions (level_id);

CREATE INDEX IF NOT EXISTS proof_submissions_problem_idx
	ON proof_submissions (problem_id);
