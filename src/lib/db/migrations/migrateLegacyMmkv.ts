import { eq, inArray } from "drizzle-orm";
import type { NoteType, NoteWithTags, Tag } from "../../../types";
import { MOCK_NOTES } from "../../mockData";
import { storage } from "../../db";
import type { db } from "../index";
import { insertSeedNotesIntoTransaction } from "../seed";
import { noteTags, notes, tags } from "../schema";

const NOTES_KEY = "notes";
const FAVORITE_NOTE_IDS_KEY = "favorite_note_ids";
const MIGRATION_KEY = "taammul.sqlite.legacy-mmkv-v1.complete";

type Database = typeof db;
type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
type LegacyNote = NoteWithTags;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNoteType = (value: unknown): value is NoteType =>
  value === "ayah" || value === "hadith" || value === "reflection";

const isTimestamp = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const stableHash = (value: string): string => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};

function readLegacyArray(
  serialized: string | undefined,
  key: string,
): unknown[] {
  if (serialized === undefined) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch (error) {
    throw new Error(`Could not parse legacy MMKV "${key}" data.`, {
      cause: error,
    });
  }

  if (!Array.isArray(parsed)) {
    throw new Error(`Legacy MMKV "${key}" data must be an array.`);
  }

  return parsed;
}

function normalizeLegacyTags(
  value: unknown,
  noteIndex: number,
): { tags: Tag[]; incomplete: boolean } {
  if (value === undefined) return { tags: [], incomplete: false };
  if (!Array.isArray(value)) return { tags: [], incomplete: true };

  let incomplete = false;
  const seenNames = new Set<string>();
  const normalizedTags = value.flatMap((tag, tagIndex): Tag[] => {
    if (!isRecord(tag) || typeof tag.name !== "string" || !tag.name.trim()) {
      incomplete = true;
      return [];
    }

    const name = tag.name.trim();
    if (seenNames.has(name)) return [];
    seenNames.add(name);

    const id =
      typeof tag.id === "string" && tag.id.trim()
        ? tag.id
        : `legacy-tag-${stableHash(name)}-${noteIndex}-${tagIndex}`;

    return [{ id, name }];
  });

  return { tags: normalizedTags, incomplete };
}

function normalizeLegacyNotes(
  values: unknown[],
  favoriteIds: Set<string>,
): { notes: LegacyNote[]; incomplete: boolean } {
  const usedIds = new Set<string>();
  let incomplete = false;
  const normalizedNotes = values.flatMap((value, index): LegacyNote[] => {
    if (!isRecord(value) || typeof value.text !== "string") {
      incomplete = true;
      return [];
    }

    const legacyId =
      typeof value.id === "string" && value.id.trim() ? value.id : undefined;
    let id = legacyId ?? `legacy-${index}-${stableHash(value.text)}`;
    if (usedIds.has(id)) {
      incomplete = true;
      id = `legacy-${index}-${stableHash(value.text)}`;
    }
    let suffix = 1;
    const baseId = id;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);

    const normalizedTags = normalizeLegacyTags(value.tags, index);
    incomplete ||= normalizedTags.incomplete;
    const createdAt = isTimestamp(value.createdAt) ? value.createdAt : 0;
    const updatedAt = isTimestamp(value.updatedAt)
      ? value.updatedAt
      : createdAt;

    return [
      {
        id,
        text: value.text,
        type: isNoteType(value.type) ? value.type : undefined,
        ayahText: typeof value.ayahText === "string" ? value.ayahText : undefined,
        surahName:
          typeof value.surahName === "string" ? value.surahName : undefined,
        ayahNumber: isTimestamp(value.ayahNumber)
          ? value.ayahNumber
          : undefined,
        hadithText:
          typeof value.hadithText === "string" ? value.hadithText : undefined,
        hadithSource:
          typeof value.hadithSource === "string"
            ? value.hadithSource
            : undefined,
        isFavorite: value.isFavorite === true || favoriteIds.has(legacyId ?? ""),
        createdAt,
        updatedAt,
        tags: normalizedTags.tags,
      },
    ];
  });

  return { notes: normalizedNotes, incomplete };
}

async function ensureTag(tx: Transaction, tag: Tag): Promise<string> {
  const [sameName] = await tx
    .select({ id: tags.id })
    .from(tags)
    .where(eq(tags.name, tag.name))
    .limit(1);
  if (sameName) return sameName.id;

  let id = tag.id;
  let suffix = 1;
  while (true) {
    const [sameId] = await tx
      .select({ name: tags.name })
      .from(tags)
      .where(eq(tags.id, id))
      .limit(1);
    if (!sameId || sameId.name === tag.name) break;
    id = `${tag.id}-${suffix}`;
    suffix += 1;
  }

  await tx
    .insert(tags)
    .values({ id, name: tag.name })
    .onConflictDoNothing();

  const [storedTag] = await tx
    .select({ id: tags.id })
    .from(tags)
    .where(eq(tags.name, tag.name))
    .limit(1);

  if (!storedTag) {
    throw new Error(`Failed to migrate tag "${tag.name}".`);
  }

  return storedTag.id;
}

async function migrateNotes(
  tx: Transaction,
  legacyNotes: LegacyNote[],
): Promise<void> {
  for (const note of legacyNotes) {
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
        hadithSource: note.hadithSource ?? null,
        isFavorite: note.isFavorite ?? false,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
      })
      .onConflictDoNothing();

    const [storedNote] = await tx
      .select({
        id: notes.id,
        text: notes.text,
        type: notes.type,
        ayahText: notes.ayahText,
        surahName: notes.surahName,
        ayahNumber: notes.ayahNumber,
        hadithText: notes.hadithText,
        hadithSource: notes.hadithSource,
        isFavorite: notes.isFavorite,
        createdAt: notes.createdAt,
        updatedAt: notes.updatedAt,
      })
      .from(notes)
      .where(eq(notes.id, note.id))
      .limit(1);

    if (
      !storedNote ||
      storedNote.text !== note.text ||
      storedNote.type !== (note.type ?? null) ||
      storedNote.ayahText !== (note.ayahText ?? null) ||
      storedNote.surahName !== (note.surahName ?? null) ||
      storedNote.ayahNumber !== (note.ayahNumber ?? null) ||
      storedNote.hadithText !== (note.hadithText ?? null) ||
      storedNote.hadithSource !== (note.hadithSource ?? null) ||
      storedNote.isFavorite !== note.isFavorite ||
      storedNote.createdAt !== note.createdAt ||
      storedNote.updatedAt !== note.updatedAt
    ) {
      throw new Error(`Could not verify migrated note "${note.id}".`);
    }

    for (const tag of note.tags) {
      const tagId = await ensureTag(tx, tag);
      await tx
        .insert(noteTags)
        .values({ noteId: note.id, tagId })
        .onConflictDoNothing();
    }
  }

  const noteIds = legacyNotes.map(({ id }) => id);
  if (noteIds.length === 0) return;

  const expectedLinks = new Set(
    legacyNotes.flatMap((note) =>
      note.tags.map((tag) => `${note.id}\0${tag.name}`),
    ),
  );
  const storedLinks = await tx
    .select({ noteId: noteTags.noteId, name: tags.name })
    .from(noteTags)
    .innerJoin(tags, eq(noteTags.tagId, tags.id))
    .where(inArray(noteTags.noteId, noteIds));
  const storedLinkKeys = new Set(
    storedLinks.map(({ noteId, name }) => `${noteId}\0${name}`),
  );
  if (
    storedLinkKeys.size !== expectedLinks.size ||
    [...expectedLinks].some((key) => !storedLinkKeys.has(key))
  ) {
    throw new Error("Could not verify all migrated note tags.");
  }
}

export async function migrateLegacyMmkv(database: Database): Promise<void> {
  if (storage.getString(MIGRATION_KEY) === "true") return;

  const serializedNotes = storage.getString(NOTES_KEY);
  const serializedFavoriteIds = storage.getString(FAVORITE_NOTE_IDS_KEY);
  const legacyNotes = readLegacyArray(serializedNotes, NOTES_KEY);
  const legacyFavoriteIds = readLegacyArray(
    serializedFavoriteIds,
    FAVORITE_NOTE_IDS_KEY,
  );
  const favoriteIds = new Set(
    legacyFavoriteIds.filter(
      (id): id is string => typeof id === "string",
    ),
  );
  const normalized = normalizeLegacyNotes(legacyNotes, favoriteIds);
  const hadLegacyNotes = serializedNotes !== undefined;
  const needsInitialSeed =
    !hadLegacyNotes && storage.getBoolean("db_initialized") !== true;

  await database.transaction(async (tx) => {
    await migrateNotes(tx, normalized.notes);

    if (needsInitialSeed && normalized.notes.length === 0) {
      const [existingNote] = await tx
        .select({ id: notes.id })
        .from(notes)
        .limit(1);
      if (!existingNote) {
        await insertSeedNotesIntoTransaction(
          tx,
          MOCK_NOTES.map((note) => ({
            ...note,
            isFavorite:
              note.isFavorite === true || favoriteIds.has(note.id),
          })),
        );
      }
    }

    if (normalized.incomplete) {
      console.error(
        "Some legacy MMKV note or tag entries were incomplete and were skipped. The original MMKV data was retained for retry.",
      );
      return;
    }

    if (normalized.notes.length > 0) {
      const storedNotes = await tx
        .select({ id: notes.id })
        .from(notes)
        .where(
          inArray(
            notes.id,
            normalized.notes.map(({ id }) => id),
          ),
        );
      if (storedNotes.length !== normalized.notes.length) {
        throw new Error("Could not verify the legacy MMKV note count.");
      }
    }
  });

  if (normalized.incomplete) return;
  storage.set(MIGRATION_KEY, "true");
}
