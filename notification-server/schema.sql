-- D1 schema for notification subscriptions only; never store ledger data.
CREATE TABLE IF NOT EXISTS subscriptions (
 id TEXT PRIMARY KEY,
 endpoint TEXT NOT NULL UNIQUE,
 p256dh TEXT NOT NULL,
 auth TEXT NOT NULL,
 token_hash TEXT NOT NULL,
 day INTEGER NOT NULL CHECK(day BETWEEN 0 AND 6),
 time TEXT NOT NULL,
 zone TEXT NOT NULL,
 language TEXT NOT NULL CHECK(language IN ('ja','en')),
 enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
 last_sent_date TEXT,
 claim_date TEXT,
 claim_token TEXT,
 created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS subscriptions_enabled ON subscriptions(enabled,id);
