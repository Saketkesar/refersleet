-- Cloudflare D1 schema for Refersleet shared verification votes
-- Run: wrangler d1 execute refersleet-votes --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('working', 'not_working', 'reward_changed')),
  voter_hash TEXT NOT NULL,
  vote_day TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (slug, voter_hash, vote_day)
);

CREATE INDEX IF NOT EXISTS idx_votes_slug ON votes (slug);
CREATE INDEX IF NOT EXISTS idx_votes_slug_status_created ON votes (slug, status, created_at DESC);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  voter_hash TEXT NOT NULL,
  vote_day TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_comments_slug_created ON comments (slug, created_at DESC);

