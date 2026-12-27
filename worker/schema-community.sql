-- Gradis v2.6.21 Community & Admin Schema (also auto-applied by worker/index.js on first call)
-- Run manually in Cloudflare D1 Console only if you prefer explicit migrations.

ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user';
ALTER TABLE users ADD COLUMN display_name TEXT;

CREATE TABLE IF NOT EXISTS comm_members (
  member_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  username TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  updated INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS comm_messages (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL,
  author_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_comm_msg_chan ON comm_messages(channel, created);

CREATE TABLE IF NOT EXISTS comm_reactions (
  msg_id TEXT NOT NULL,
  reactor_id TEXT NOT NULL,
  emoji TEXT NOT NULL,
  created INTEGER NOT NULL,
  PRIMARY KEY (msg_id, reactor_id, emoji)
);

CREATE TABLE IF NOT EXISTS comm_feedback (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  author_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_seen',
  admin_note TEXT,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_comm_fb_upd ON comm_feedback(updated);

CREATE TABLE IF NOT EXISTS comm_votes (
  item_id TEXT NOT NULL,
  voter_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  PRIMARY KEY (item_id, voter_id)
);
