-- Apply after schema.sql.
CREATE TABLE IF NOT EXISTS scheduler_state (
 id INTEGER PRIMARY KEY CHECK(id=1),
 cursor TEXT NOT NULL DEFAULT '',
 updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
INSERT OR IGNORE INTO scheduler_state(id,cursor) VALUES(1,'');
