import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const MIGRATIONS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS _flash_local_migrations (
    name TEXT PRIMARY KEY NOT NULL,
    checksum TEXT NOT NULL,
    applied_at TEXT NOT NULL
  )
`;

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function migrationFiles(root) {
  const entries = await readdir(root, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && /^\d+.*\.sql$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, "en"));
}

export async function applyMigrations(database, migrationsRoot) {
  await database.prepare(MIGRATIONS_TABLE_SQL).run();
  const files = await migrationFiles(migrationsRoot);

  for (const name of files) {
    const sql = await readFile(path.join(migrationsRoot, name), "utf8");
    const checksum = sha256(sql);
    const applied = await database
      .prepare(
        "SELECT checksum FROM _flash_local_migrations WHERE name = ? LIMIT 1",
      )
      .bind(name)
      .first();

    if (applied) {
      if (applied.checksum !== checksum) {
        throw new Error(`MIGRATION_CHECKSUM_MISMATCH:${name}`);
      }
      continue;
    }

    const statements = sql
      .split("--> statement-breakpoint")
      .map((statement) => statement.trim())
      .filter(Boolean);
    for (const statement of statements) {
      await database.prepare(statement).run();
    }
    await database
      .prepare(
        `INSERT INTO _flash_local_migrations (name, checksum, applied_at)
         VALUES (?, ?, ?)`,
      )
      .bind(name, checksum, new Date().toISOString())
      .run();
  }

  return { applied: files.length };
}
