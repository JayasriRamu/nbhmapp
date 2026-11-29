PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS paper_plans (
	id TEXT PRIMARY KEY,
	paper_id TEXT NOT NULL UNIQUE,
	days INTEGER NOT NULL,
	pace TEXT NOT NULL,
	strong_topics_json TEXT NOT NULL DEFAULT '[]',
	checks_json TEXT NOT NULL DEFAULT '[]',
	plan_json TEXT NOT NULL,
	completed_sessions_json TEXT NOT NULL DEFAULT '[]',
	created_at TEXT NOT NULL,
	updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS paper_plans_updated_idx
	ON paper_plans (updated_at);
