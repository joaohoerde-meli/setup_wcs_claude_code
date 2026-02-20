import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const DB_FILE =
  process.env.DB_PATH ?? path.join(process.cwd(), "data", "meli-wcs.db");

// Ensure the data directory exists
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

export const db = new Database(DB_FILE);

// Enable WAL mode for better concurrent read performance
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

export function initDb(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sorters (
      id           TEXT NOT NULL PRIMARY KEY,
      sorter_id    TEXT NOT NULL UNIQUE,
      sorter_name  TEXT NOT NULL DEFAULT '',
      constraints  TEXT NOT NULL,
      nodes        TEXT NOT NULL,
      edges        TEXT NOT NULL,
      created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TRIGGER IF NOT EXISTS sorters_updated_at
    AFTER UPDATE ON sorters
    BEGIN
      UPDATE sorters SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = NEW.id;
    END;
  `);
  console.log(`[DB] SQLite ready at: ${DB_FILE}`);
}
