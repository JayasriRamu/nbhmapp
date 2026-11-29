PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS angle_progress (
	problem_id TEXT NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
	angle_id TEXT NOT NULL,
	status TEXT NOT NULL DEFAULT 'started',
	hints_used INTEGER NOT NULL DEFAULT 0,
	independent_correct INTEGER NOT NULL DEFAULT 0,
	guided_correct INTEGER NOT NULL DEFAULT 0,
	finish_correct INTEGER NOT NULL DEFAULT 0,
	rating INTEGER,
	updated_at TEXT NOT NULL DEFAULT (datetime('now')),
	PRIMARY KEY (problem_id, angle_id)
);

CREATE INDEX IF NOT EXISTS angle_progress_problem_idx
	ON angle_progress (problem_id);

CREATE INDEX IF NOT EXISTS angle_progress_rating_idx
	ON angle_progress (rating);
