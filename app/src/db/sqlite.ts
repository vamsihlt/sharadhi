import Database from "better-sqlite3";
import path from "path";

let db: Database.Database | null = null;

export type VerifiedUser = {
  id: string;
  name: string;
  mobile: string;
  bikeNumber: string;
  createdAtIso: string;
};

function getDb() {
  if (db) return db;

  const dbPath = path.join(process.cwd(), "data.sqlite");
  db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS verified_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      bike_number TEXT NOT NULL,
      created_at_iso TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_verified_users_mobile
      ON verified_users(mobile);
  `);

  return db;
}

export function upsertVerifiedUser(input: {
  name: string;
  mobile: string;
  bikeNumber: string;
}): VerifiedUser {
  const nowIso = new Date().toISOString();
  const id = `${input.mobile}`;

  const database = getDb();

  database
    .prepare(
      `INSERT INTO verified_users (id, name, mobile, bike_number, created_at_iso)
       VALUES (@id, @name, @mobile, @bikeNumber, @createdAtIso)
       ON CONFLICT(id) DO UPDATE SET
         name=excluded.name,
         bike_number=excluded.bike_number
      `,
    )
    .run({
      id,
      name: input.name,
      mobile: input.mobile,
      bikeNumber: input.bikeNumber,
      createdAtIso: nowIso,
    });

  const row = database
    .prepare(
      `SELECT id, name, mobile, bike_number as bikeNumber, created_at_iso as createdAtIso
       FROM verified_users WHERE id = ?`,
    )
    .get(id) as VerifiedUser;

  return row;
}

export function getVerifiedUserById(id: string): VerifiedUser | null {
  const database = getDb();
  const row = database
    .prepare(
      `SELECT id, name, mobile, bike_number as bikeNumber, created_at_iso as createdAtIso
       FROM verified_users WHERE id = ?`,
    )
    .get(id) as VerifiedUser | undefined;

  return row ?? null;
}

export function listVerifiedUsers(): VerifiedUser[] {
  const database = getDb();
  const rows = database
    .prepare(
      `SELECT id, name, mobile, bike_number as bikeNumber, created_at_iso as createdAtIso
       FROM verified_users
       ORDER BY created_at_iso DESC`,
    )
    .all() as VerifiedUser[];

  return rows;
}
