PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS problems (
	id TEXT PRIMARY KEY,
	schema_version INTEGER NOT NULL,
	exam TEXT NOT NULL,
	year INTEGER,
	number INTEGER,
	topic TEXT NOT NULL,
	source_type TEXT NOT NULL,
	is_real_past_paper INTEGER NOT NULL,
	source_attribution TEXT NOT NULL,
	difficulty TEXT NOT NULL,
	title TEXT NOT NULL,
	blurb_md TEXT NOT NULL,
	payload_json TEXT NOT NULL,
	content_hash TEXT NOT NULL,
	created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ladder_levels (
	id TEXT PRIMARY KEY,
	problem_id TEXT NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
	level INTEGER NOT NULL,
	kind TEXT NOT NULL,
	label TEXT NOT NULL,
	payload_json TEXT NOT NULL,
	UNIQUE (problem_id, level)
);

CREATE TABLE IF NOT EXISTS attempts (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	level_id TEXT NOT NULL REFERENCES ladder_levels(id),
	response_json TEXT NOT NULL,
	is_correct INTEGER NOT NULL,
	error_class TEXT,
	created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS progress (
	level_id TEXT PRIMARY KEY REFERENCES ladder_levels(id) ON DELETE CASCADE,
	status TEXT NOT NULL DEFAULT 'locked',
	attempts_count INTEGER NOT NULL DEFAULT 0,
	cleared_at TEXT
);

CREATE TABLE IF NOT EXISTS energy_sessions (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	mood TEXT NOT NULL,
	started_at TEXT NOT NULL DEFAULT (datetime('now')),
	ended_at TEXT
);

CREATE TABLE IF NOT EXISTS portfolio_entries (
	problem_id TEXT PRIMARY KEY REFERENCES problems(id) ON DELETE CASCADE,
	reflection TEXT NOT NULL DEFAULT '',
	created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Reserved for the later edge-hint pass. Unused in the deterministic slice.
CREATE TABLE IF NOT EXISTS hint_cache (
	cache_key TEXT PRIMARY KEY,
	response_json TEXT NOT NULL,
	created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ladder_problem ON ladder_levels (problem_id);
CREATE INDEX IF NOT EXISTS idx_attempts_level ON attempts (level_id);
CREATE INDEX IF NOT EXISTS idx_progress_status ON progress (status);
