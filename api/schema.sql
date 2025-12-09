-- Database Schema for Cloudflare D1

-- Users table for GitHub OAuth authentication (keep as is)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  github_id TEXT UNIQUE NOT NULL,
  username TEXT NOT NULL,
  email TEXT,
  avatar_url TEXT,
  name TEXT,
  created_at TEXT NOT NULL,
  last_login TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_github_id ON users(github_id);

-- TODO: Add your custom tables here
-- Example:
-- CREATE TABLE IF NOT EXISTS items (
--   id TEXT PRIMARY KEY,
--   name TEXT NOT NULL,
--   description TEXT,
--   user_id TEXT NOT NULL,
--   created_at TEXT NOT NULL,
--   updated_at TEXT NOT NULL,
--   FOREIGN KEY (user_id) REFERENCES users(id)
-- );

-- CREATE INDEX IF NOT EXISTS idx_items_user_id ON items(user_id);
-- CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(created_at);
