import Database from "better-sqlite3";
import { dirname } from "node:path";
import { mkdirSync } from "node:fs";

const DB_PATH = process.env.DB_PATH ?? "./jobs.db";

mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id          TEXT PRIMARY KEY,
    status      TEXT NOT NULL,
    progress    INTEGER NOT NULL DEFAULT 0,
    input       TEXT NOT NULL,
    result      TEXT,
    error       TEXT,
    createdAt   INTEGER NOT NULL,
    updatedAt   INTEGER NOT NULL
  );
`);
