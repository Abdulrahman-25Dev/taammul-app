import { desc, eq } from "drizzle-orm";
import { db, initializeDatabase } from "../lib/db/index";
import { notes } from "../lib/db/schema";
import type { NoteWithTags } from "../types";
import { getNotesWithTags } from "./notes.repository";

export async function getFavoriteNotes(): Promise<NoteWithTags[]> {
  await initializeDatabase();
  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.isFavorite, true))
    .orderBy(desc(notes.createdAt));
  return getNotesWithTags(rows);
}

export async function toggleFavorite(
  id: string,
): Promise<boolean | undefined> {
  await initializeDatabase();
  return db.transaction(async (tx) => {
    const [note] = await tx
      .select({ isFavorite: notes.isFavorite })
      .from(notes)
      .where(eq(notes.id, id))
      .limit(1);
    if (!note) return undefined;

    const isFavorite = !note.isFavorite;
    await tx
      .update(notes)
      .set({ isFavorite, updatedAt: Date.now() })
      .where(eq(notes.id, id));
    return isFavorite;
  });
}
