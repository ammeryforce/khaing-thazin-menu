import "server-only";

import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

// The repository still uses Node 20's type definitions. Declare the subset of
// Node's SQLite API used here until the project upgrades those definitions.
type SqlValue = string | number | null;
export type SqlRow = Record<string, string | number | null>;

type SqliteDatabase = {
  exec(sql: string): void;
  prepare(sql: string): {
    all(...values: SqlValue[]): SqlRow[];
    get(...values: SqlValue[]): SqlRow | undefined;
    run(...values: SqlValue[]): { changes: number | bigint };
  };
};

let database: SqliteDatabase | undefined;

export function getDatabase() {
  if (database) return database;

  const sqlite = process.getBuiltinModule("node:sqlite") as
    | { DatabaseSync: new (path: string) => SqliteDatabase }
    | undefined;
  if (!sqlite) throw new Error("SmartDine requires Node.js 22.13 or newer for SQLite.");

  const path = resolve(process.env.SMARTDINE_DB_PATH || ".smartdine/restaurant.sqlite");
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });

  const db = new sqlite.DatabaseSync(path);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY,
      guest_key TEXT NOT NULL,
      request_id TEXT NOT NULL,
      request_fingerprint TEXT NOT NULL,
      table_number INTEGER NOT NULL,
      items_json TEXT NOT NULL,
      note TEXT NOT NULL,
      total INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'Preparing', 'Ready', 'Served')),
      created_at TEXT NOT NULL,
      paid_at TEXT,
      UNIQUE (guest_key, request_id)
    );

    CREATE INDEX IF NOT EXISTS orders_guest_id ON orders (guest_key, id DESC);

    CREATE TABLE IF NOT EXISTS menu_overrides (
      item_id INTEGER PRIMARY KEY,
      price INTEGER NOT NULL CHECK (price > 0),
      available INTEGER NOT NULL CHECK (available IN (0, 1))
    );

    CREATE TABLE IF NOT EXISTS workspace_sessions (
      token_hash TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK (role IN ('staff', 'admin')),
      credential_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
  `);

  database = db;
  return db;
}
