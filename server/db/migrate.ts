import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const DB_PATH = process.env.DB_PATH ?? join(__dirname, "../tohendo.db");

export function openDb(): DatabaseSync {
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;");
  return db;
}

export function migrate(db: DatabaseSync): void {
  const schema = readFileSync(join(__dirname, "schema.sql"), "utf8");
  db.exec(schema);
  console.log("Migration complete.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = openDb();
  migrate(db);
  db.close();
  console.log("Done.");
}
