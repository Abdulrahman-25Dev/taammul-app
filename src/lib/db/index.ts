import { drizzle } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { openDatabaseSync } from "expo-sqlite";
import migrations from "./migrations/generated/migrations";
import * as relations from "./relations";
import * as schema from "./schema";
import { migrateLegacyMmkv } from "./migrations/migrateLegacyMmkv";

const sqlite = openDatabaseSync("taammul.db");
sqlite.execSync("PRAGMA foreign_keys = ON;");

export const db = drizzle(sqlite, { schema: { ...schema, ...relations } });

let initialization: Promise<void> | null = null;

export function initializeDatabase(): Promise<void> {
  if (!initialization) {
    initialization = (async () => {
      await migrate(db, migrations);
      await migrateLegacyMmkv(db);
    })().catch((error: unknown) => {
      initialization = null;
      throw error;
    });
  }

  return initialization;
}
