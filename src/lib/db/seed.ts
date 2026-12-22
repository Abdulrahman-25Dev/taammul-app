import { eq } from "drizzle-orm";
import type { NoteWithTags } from "../../types";
import type { db } from "./index";
import { noteTags, notes, tags } from "./schema";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function insertNotes(tx: Transaction, seedNotes: NoteWithTags[]) {
  for (const note of seedNotes) {
    await tx
      .insert(notes)
      .values({
        id: note.id,
        text: note.text,
        type: note.type ?? null,
        ayahText: note.ayahText ?? null,
        surahName: note.surahName ?? null,
        ayahNumber: note.ayahNumber ?? null,
        hadithText: note.hadithText ?? null,
        hadithNarrator: note.hadithNarrator ?? null,
        hadithSource: note.hadithSource ?? null,
        isFavorite: note.isFavorite ?? false,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
      })
      .onConflictDoNothing();

    for (const tag of note.tags) {
      await tx
        .insert(tags)
        .values(tag)
        .onConflictDoNothing({ target: tags.name });
      const [storedTag] = await tx
        .select({ id: tags.id })
        .from(tags)
        .where(eq(tags.name, tag.name))
        .limit(1);

      if (!storedTag) {
        throw new Error(`Failed to seed tag "${tag.name}".`);
      }

      await tx
        .insert(noteTags)
        .values({ noteId: note.id, tagId: storedTag.id })
        .onConflictDoNothing();
    }
  }
}

export async function insertSeedNotesIntoTransaction(
  tx: Transaction,
  seedNotes: NoteWithTags[],
): Promise<void> {
  await insertNotes(tx, seedNotes);
}
