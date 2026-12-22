import { desc, eq, inArray, like, or } from "drizzle-orm";
import type { NoteWithTags, Tag } from "../types";
import { db, initializeDatabase } from "../lib/db/index";
import { noteTags, notes, tags } from "../lib/db/schema";

type NoteRow = typeof notes.$inferSelect;
type NoteInsert = typeof notes.$inferInsert;
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type NewNote = Omit<NoteWithTags, "id" | "createdAt" | "updatedAt"> &
  Partial<Pick<NoteWithTags, "id" | "createdAt" | "updatedAt">>;

async function getUniqueTagId(
  tx: Transaction,
  requestedId: string,
  name: string,
): Promise<string> {
  const [sameName] = await tx
    .select({ id: tags.id })
    .from(tags)
    .where(eq(tags.name, name))
    .limit(1);
  if (sameName) return sameName.id;

  let id = requestedId;
  let suffix = 1;
  while (true) {
    const [existingId] = await tx
      .select({ id: tags.id, name: tags.name })
      .from(tags)
      .where(eq(tags.id, id))
      .limit(1);
    if (!existingId || existingId.name === name) return id;
    id = `${requestedId}-${suffix}`;
    suffix += 1;
  }
}

async function ensureTag(tx: Transaction, tag: Tag): Promise<string> {
  const id = await getUniqueTagId(tx, tag.id, tag.name);
  await tx
    .insert(tags)
    .values({ id, name: tag.name })
    .onConflictDoNothing();

  const [storedTag] = await tx
    .select({ id: tags.id })
    .from(tags)
    .where(eq(tags.name, tag.name))
    .limit(1);
  if (!storedTag) throw new Error(`Failed to save tag "${tag.name}".`);
  return storedTag.id;
}

async function replaceNoteTags(
  tx: Transaction,
  noteId: string,
  noteTagsInput: Tag[],
): Promise<void> {
  await tx.delete(noteTags).where(eq(noteTags.noteId, noteId));
  const seenNames = new Set<string>();

  for (const tag of noteTagsInput) {
    const name = tag.name.trim();
    if (!name || seenNames.has(name)) continue;
    seenNames.add(name);
    const tagId = await ensureTag(tx, { ...tag, name });
    await tx
      .insert(noteTags)
      .values({ noteId, tagId })
      .onConflictDoNothing();
  }
}

export async function getNotesWithTags(
  rows: NoteRow[],
): Promise<NoteWithTags[]> {
  if (rows.length === 0) return [];

  const noteIds = rows.map(({ id }) => id);
  const tagRows = await db
    .select({
      noteId: noteTags.noteId,
      id: tags.id,
      name: tags.name,
    })
    .from(noteTags)
    .innerJoin(tags, eq(noteTags.tagId, tags.id))
    .where(inArray(noteTags.noteId, noteIds));

  const tagsByNote = new Map<string, Tag[]>();
  for (const tag of tagRows) {
    const noteTagList = tagsByNote.get(tag.noteId) ?? [];
    noteTagList.push({ id: tag.id, name: tag.name });
    tagsByNote.set(tag.noteId, noteTagList);
  }

  return rows.map((row) => ({
    ...row,
    type: row.type ?? undefined,
    ayahText: row.ayahText ?? undefined,
    surahName: row.surahName ?? undefined,
    ayahNumber: row.ayahNumber ?? undefined,
    hadithText: row.hadithText ?? undefined,
    hadithNarrator: row.hadithNarrator ?? undefined,
    hadithSource: row.hadithSource ?? undefined,
    tags: tagsByNote.get(row.id) ?? [],
  }));
}

export async function getAllNotes(): Promise<NoteWithTags[]> {
  await initializeDatabase();
  const rows = await db.select().from(notes).orderBy(desc(notes.createdAt));
  return getNotesWithTags(rows);
}

export async function getNoteById(
  id: string,
): Promise<NoteWithTags | undefined> {
  await initializeDatabase();
  const [row] = await db.select().from(notes).where(eq(notes.id, id)).limit(1);
  if (!row) return undefined;
  const [note] = await getNotesWithTags([row]);
  return note;
}

function createNoteId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function createUniqueNoteId(tx: Transaction): Promise<string> {
  let id = createNoteId();
  let suffix = 1;
  let [existing] = await tx
    .select({ id: notes.id })
    .from(notes)
    .where(eq(notes.id, id))
    .limit(1);
  while (existing) {
    id = `${createNoteId()}-${suffix}`;
    suffix += 1;
    [existing] = await tx
      .select({ id: notes.id })
      .from(notes)
      .where(eq(notes.id, id))
      .limit(1);
  }
  return id;
}

export async function createNote(input: NewNote): Promise<NoteWithTags> {
  await initializeDatabase();
  const createdAt = input.createdAt ?? Date.now();
  const updatedAt = input.updatedAt ?? createdAt;
  let insertedId = input.id;

  await db.transaction(async (tx) => {
    insertedId ??= await createUniqueNoteId(tx);
    const values: NoteInsert = {
      id: insertedId,
      text: input.text,
      type: input.type ?? null,
      ayahText: input.ayahText ?? null,
      surahName: input.surahName ?? null,
      ayahNumber: input.ayahNumber ?? null,
      hadithText: input.hadithText ?? null,
      hadithNarrator: input.hadithNarrator ?? null,
      hadithSource: input.hadithSource ?? null,
      isFavorite: input.isFavorite ?? false,
      createdAt,
      updatedAt,
    };
    await tx.insert(notes).values(values);
    await replaceNoteTags(tx, insertedId, input.tags);
  });

  if (!insertedId) throw new Error("The new note ID could not be created.");
  const created = await getNoteById(insertedId);
  if (!created) throw new Error("The new note could not be loaded.");
  return created;
}

function getNoteUpdates(
  updates: Partial<NoteWithTags>,
  updatedAt: number,
): Partial<NoteInsert> {
  const values: Partial<NoteInsert> = { updatedAt };
  if (typeof updates.text === "string") values.text = updates.text;
  if ("type" in updates) values.type = updates.type ?? null;
  if ("ayahText" in updates) values.ayahText = updates.ayahText ?? null;
  if ("surahName" in updates) values.surahName = updates.surahName ?? null;
  if ("ayahNumber" in updates) values.ayahNumber = updates.ayahNumber ?? null;
  if ("hadithText" in updates) values.hadithText = updates.hadithText ?? null;
  if ("hadithNarrator" in updates) {
    values.hadithNarrator = updates.hadithNarrator ?? null;
  }
  if ("hadithSource" in updates) {
    values.hadithSource = updates.hadithSource ?? null;
  }
  if (typeof updates.isFavorite === "boolean") {
    values.isFavorite = updates.isFavorite;
  }
  if (typeof updates.createdAt === "number") values.createdAt = updates.createdAt;
  return values;
}

export async function updateNote(
  id: string,
  updates: Partial<NoteWithTags>,
): Promise<NoteWithTags | undefined> {
  await initializeDatabase();
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: notes.id })
      .from(notes)
      .where(eq(notes.id, id))
      .limit(1);
    if (!existing) return;

    await tx
      .update(notes)
      .set(getNoteUpdates(updates, Date.now()))
      .where(eq(notes.id, id));

    if (Array.isArray(updates.tags)) {
      await replaceNoteTags(tx, id, updates.tags);
    }
  });

  return getNoteById(id);
}

export async function deleteNote(id: string): Promise<void> {
  await initializeDatabase();
  await db.transaction(async (tx) => {
    await tx.delete(noteTags).where(eq(noteTags.noteId, id));
    await tx.delete(notes).where(eq(notes.id, id));
  });
}

export async function searchNotes(query: string): Promise<NoteWithTags[]> {
  await initializeDatabase();
  const term = query.trim();
  if (!term) return getAllNotes();

  const pattern = `%${term}%`;
  const [matchingNotes, matchingTags] = await Promise.all([
    db
      .select({ id: notes.id })
      .from(notes)
      .where(
        or(
          like(notes.text, pattern),
          like(notes.ayahText, pattern),
          like(notes.surahName, pattern),
          like(notes.hadithText, pattern),
          like(notes.hadithNarrator, pattern),
          like(notes.hadithSource, pattern),
        ),
      ),
    db
      .select({ noteId: noteTags.noteId })
      .from(noteTags)
      .innerJoin(tags, eq(noteTags.tagId, tags.id))
      .where(like(tags.name, pattern)),
  ]);
  const ids = [
    ...new Set([
      ...matchingNotes.map(({ id }) => id),
      ...matchingTags.map(({ noteId }) => noteId),
    ]),
  ];
  if (ids.length === 0) return [];

  const rows = await db
    .select()
    .from(notes)
    .where(inArray(notes.id, ids))
    .orderBy(desc(notes.createdAt));
  return getNotesWithTags(rows);
}

export async function clearAllNotes(): Promise<void> {
  await initializeDatabase();
  await db.transaction(async (tx) => {
    await tx.delete(noteTags);
    await tx.delete(notes);
    await tx.delete(tags);
  });
}
