import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { db, initializeDatabase } from "../lib/db/index";
import { noteTags, notes, tags } from "../lib/db/schema";

export type BackupExportResult = "shared" | "sharing-unavailable";

export type BackupSaveResult = { fileName: string } | null;

async function createBackupJson(): Promise<{ fileName: string; json: string }> {
  await initializeDatabase();
  const exportedAt = new Date();
  const data = await db.transaction(async (tx) => {
    const noteRows = await tx.select().from(notes);
    const tagRows = await tx.select().from(tags);
    const noteTagRows = await tx.select().from(noteTags);

    return {
      notes: noteRows,
      tags: tagRows,
      noteTags: noteTagRows,
    };
  });

  const backup = {
    app: "Taammul",
    schemaVersion: 1,
    exportedAt: exportedAt.toISOString(),
    data,
  };
  const timestamp = exportedAt.toISOString().replace(/[:.]/g, "-");

  return {
    fileName: `taammul-backup-${timestamp}.json`,
    json: JSON.stringify(backup, null, 2),
  };
}

export async function exportBackup(): Promise<BackupExportResult> {
  if (!(await Sharing.isAvailableAsync())) return "sharing-unavailable";

  const { fileName, json } = await createBackupJson();
  const file = new File(Paths.cache, fileName);

  file.create();
  await file.write(json);
  await Sharing.shareAsync(file.uri, {
    dialogTitle: "نسخة احتياطية من تأمل",
    mimeType: "application/json",
  });

  return "shared";
}

export async function saveBackupToDevice(): Promise<BackupSaveResult> {
  let directory: Directory;
  try {
    directory = await Directory.pickDirectoryAsync();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "The file picker was cancelled by the user"
    ) {
      return null;
    }
    throw error;
  }

  const { fileName, json } = await createBackupJson();
  const file = directory.createFile(fileName, "application/json");
  await file.write(json);
  return { fileName };
}
