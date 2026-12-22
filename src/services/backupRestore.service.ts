import { File } from "expo-file-system";
import { db, initializeDatabase } from "../lib/db/index";
import { noteTags, notes, tags } from "../lib/db/schema";

const SUPPORTED_SCHEMA_VERSION = 1;

type BackupNote = typeof notes.$inferSelect;
type BackupTag = typeof tags.$inferSelect;
type BackupNoteTag = typeof noteTags.$inferSelect;

type ValidatedBackup = {
  notes: BackupNote[];
  tags: BackupTag[];
  noteTags: BackupNoteTag[];
};

export type BackupRestoreResult = {
  notesAdded: number;
  tagsAdded: number;
  relationsRestored: number;
  notesSkippedDueToConflict: number;
};

export class BackupRestoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BackupRestoreError";
  }
}

function invalid(detail: string): never {
  throw new BackupRestoreError(`ملف النسخة الاحتياطية غير صالح: ${detail}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readField(
  record: Record<string, unknown>,
  field: string,
  path: string,
): unknown {
  if (!Object.prototype.hasOwnProperty.call(record, field)) {
    invalid(`الحقل ${path}.${field} مفقود.`);
  }
  return record[field];
}

function requiredString(value: unknown, path: string): string {
  if (typeof value !== "string") {
    invalid(`الحقل ${path} يجب أن يكون نصاً.`);
  }
  return value;
}

function nullableString(value: unknown, path: string): string | null {
  if (value !== null && typeof value !== "string") {
    invalid(`الحقل ${path} يجب أن يكون نصاً أو null.`);
  }
  return value;
}

function optionalNullableString(
  record: Record<string, unknown>,
  field: string,
  path: string,
): string | null {
  if (!Object.prototype.hasOwnProperty.call(record, field)) return null;
  return nullableString(record[field], `${path}.${field}`);
}

function validateNotes(value: unknown): BackupNote[] {
  if (!Array.isArray(value)) invalid("data.notes يجب أن تكون مصفوفة.");

  const ids = new Set<string>();
  return value.map((item: unknown, index: number) => {
    const path = `data.notes[${index}]`;
    if (!isRecord(item)) invalid(`${path} يجب أن يكون كائناً.`);

    const id = requiredString(readField(item, "id", path), `${path}.id`);
    if (ids.has(id)) invalid(`معرّف الملاحظة ${id} مكرر.`);
    ids.add(id);

    const text = readField(item, "text", path);
    if (typeof text !== "string")
      invalid(`الحقل ${path}.text يجب أن يكون نصاً.`);

    const rawType = readField(item, "type", path);
    if (rawType !== null && typeof rawType !== "string") {
      invalid(`الحقل ${path}.type يجب أن يكون نصاً أو null.`);
    }

    const ayahNumber = readField(item, "ayahNumber", path);
    if (
      ayahNumber !== null &&
      (!Number.isInteger(ayahNumber) || typeof ayahNumber !== "number")
    ) {
      invalid(`الحقل ${path}.ayahNumber يجب أن يكون عدداً صحيحاً أو null.`);
    }

    const isFavorite = readField(item, "isFavorite", path);
    if (typeof isFavorite !== "boolean") {
      invalid(`الحقل ${path}.isFavorite يجب أن يكون منطقياً.`);
    }

    const createdAt = readField(item, "createdAt", path);
    const updatedAt = readField(item, "updatedAt", path);
    if (typeof createdAt !== "number" || !Number.isInteger(createdAt)) {
      invalid(`الحقل ${path}.createdAt يجب أن يكون عدداً صحيحاً.`);
    }
    if (typeof updatedAt !== "number" || !Number.isInteger(updatedAt)) {
      invalid(`الحقل ${path}.updatedAt يجب أن يكون عدداً صحيحاً.`);
    }

    return {
      id,
      text,
      type: rawType as BackupNote["type"],
      ayahText: nullableString(
        readField(item, "ayahText", path),
        `${path}.ayahText`,
      ),
      surahName: nullableString(
        readField(item, "surahName", path),
        `${path}.surahName`,
      ),
      ayahNumber,
      hadithText: nullableString(
        readField(item, "hadithText", path),
        `${path}.hadithText`,
      ),
      hadithNarrator: optionalNullableString(
        item,
        "hadithNarrator",
        path,
      ),
      hadithSource: nullableString(
        readField(item, "hadithSource", path),
        `${path}.hadithSource`,
      ),
      isFavorite,
      createdAt,
      updatedAt,
    };
  });
}

function validateTags(value: unknown): BackupTag[] {
  if (!Array.isArray(value)) invalid("data.tags يجب أن تكون مصفوفة.");

  const ids = new Set<string>();
  const names = new Set<string>();
  return value.map((item: unknown, index: number) => {
    const path = `data.tags[${index}]`;
    if (!isRecord(item)) invalid(`${path} يجب أن يكون كائناً.`);

    const id = requiredString(readField(item, "id", path), `${path}.id`);
    const name = requiredString(readField(item, "name", path), `${path}.name`);
    if (ids.has(id)) invalid(`معرّف الوسم ${id} مكرر.`);
    if (names.has(name)) invalid(`اسم الوسم ${name} مكرر.`);
    ids.add(id);
    names.add(name);
    return { id, name };
  });
}

function validateNoteTags(value: unknown): BackupNoteTag[] {
  if (!Array.isArray(value)) invalid("data.noteTags يجب أن تكون مصفوفة.");

  const pairs = new Set<string>();
  return value.map((item: unknown, index: number) => {
    const path = `data.noteTags[${index}]`;
    if (!isRecord(item)) invalid(`${path} يجب أن يكون كائناً.`);

    const noteId = requiredString(
      readField(item, "noteId", path),
      `${path}.noteId`,
    );
    const tagId = requiredString(
      readField(item, "tagId", path),
      `${path}.tagId`,
    );
    const pair = JSON.stringify([noteId, tagId]);
    if (pairs.has(pair)) invalid(`العلاقة بين ${noteId} و${tagId} مكررة.`);
    pairs.add(pair);
    return { noteId, tagId };
  });
}

function validateBackup(value: unknown): ValidatedBackup {
  if (!isRecord(value)) invalid("المحتوى الرئيسي يجب أن يكون كائناً.");
  if (value.app !== "Taammul") invalid("الملف ليس نسخة احتياطية من Taammul.");
  if (value.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
    throw new BackupRestoreError("إصدار مخطط النسخة الاحتياطية غير مدعوم.");
  }

  const exportedAt = value.exportedAt;
  if (
    typeof exportedAt !== "string" ||
    exportedAt.trim().length === 0 ||
    !Number.isFinite(Date.parse(exportedAt))
  ) {
    invalid("تاريخ التصدير exportedAt مفقود أو غير صالح.");
  }

  if (!isRecord(value.data)) invalid("data يجب أن يكون كائناً.");
  const validatedNotes = validateNotes(readField(value.data, "notes", "data"));
  const validatedTags = validateTags(readField(value.data, "tags", "data"));
  const validatedNoteTags = validateNoteTags(
    readField(value.data, "noteTags", "data"),
  );

  const noteIds = new Set(validatedNotes.map(({ id }) => id));
  const tagIds = new Set(validatedTags.map(({ id }) => id));
  for (const relation of validatedNoteTags) {
    if (!noteIds.has(relation.noteId)) {
      invalid(`العلاقة تشير إلى ملاحظة غير موجودة (${relation.noteId}).`);
    }
    if (!tagIds.has(relation.tagId)) {
      invalid(`العلاقة تشير إلى وسم غير موجود (${relation.tagId}).`);
    }
  }

  return {
    notes: validatedNotes,
    tags: validatedTags,
    noteTags: validatedNoteTags,
  };
}

function createRelationKey(noteId: string, tagId: string): string {
  return JSON.stringify([noteId, tagId]);
}

function getAvailableTagId(
  requestedId: string,
  occupiedIds: Set<string>,
): string {
  if (!occupiedIds.has(requestedId)) return requestedId;

  let suffix = 1;
  let candidate = `${requestedId}-${suffix}`;
  while (occupiedIds.has(candidate)) {
    suffix += 1;
    candidate = `${requestedId}-${suffix}`;
  }
  return candidate;
}

async function mergeBackup(
  backup: ValidatedBackup,
): Promise<BackupRestoreResult> {
  await initializeDatabase();

  return db.transaction(async (tx) => {
    const existingNotes = await tx.select({ id: notes.id }).from(notes);
    const existingTags = await tx.select().from(tags);
    const existingRelations = await tx.select().from(noteTags);

    const existingNoteIds = new Set(existingNotes.map(({ id }) => id));
    const importableNoteIds = new Set(
      backup.notes
        .filter(({ id }) => !existingNoteIds.has(id))
        .map(({ id }) => id),
    );
    const linkedTagIds = new Set(backup.noteTags.map(({ tagId }) => tagId));
    const tagsForImportableNotes = new Set(
      backup.noteTags
        .filter(({ noteId }) => importableNoteIds.has(noteId))
        .map(({ tagId }) => tagId),
    );
    const tagsToMerge = backup.tags.filter(
      ({ id }) => !linkedTagIds.has(id) || tagsForImportableNotes.has(id),
    );
    const occupiedTagIds = new Set(existingTags.map(({ id }) => id));
    const tagIdByName = new Map(existingTags.map(({ id, name }) => [name, id]));
    const actualTagIdByBackupId = new Map<string, string>();

    let tagsAdded = 0;
    for (const backupTag of tagsToMerge) {
      const matchingTagId = tagIdByName.get(backupTag.name);
      if (matchingTagId !== undefined) {
        actualTagIdByBackupId.set(backupTag.id, matchingTagId);
        continue;
      }

      const id = getAvailableTagId(backupTag.id, occupiedTagIds);
      await tx.insert(tags).values({ id, name: backupTag.name });
      occupiedTagIds.add(id);
      tagIdByName.set(backupTag.name, id);
      actualTagIdByBackupId.set(backupTag.id, id);
      tagsAdded += 1;
    }

    const addedNoteIds = new Set<string>();
    let notesAdded = 0;
    let notesSkippedDueToConflict = 0;
    for (const backupNote of backup.notes) {
      if (existingNoteIds.has(backupNote.id)) {
        notesSkippedDueToConflict += 1;
        continue;
      }

      await tx.insert(notes).values(backupNote);
      existingNoteIds.add(backupNote.id);
      addedNoteIds.add(backupNote.id);
      notesAdded += 1;
    }

    const relationKeys = new Set(
      existingRelations.map(({ noteId, tagId }) =>
        createRelationKey(noteId, tagId),
      ),
    );
    let relationsRestored = 0;
    for (const relation of backup.noteTags) {
      if (!addedNoteIds.has(relation.noteId)) continue;

      const tagId = actualTagIdByBackupId.get(relation.tagId);
      if (tagId === undefined) {
        throw new BackupRestoreError("تعذر مطابقة أحد وسوم النسخة الاحتياطية.");
      }

      const key = createRelationKey(relation.noteId, tagId);
      if (relationKeys.has(key)) continue;

      await tx
        .insert(noteTags)
        .values({ noteId: relation.noteId, tagId })
        .onConflictDoNothing();
      relationKeys.add(key);
      relationsRestored += 1;
    }

    return {
      notesAdded,
      tagsAdded,
      relationsRestored,
      notesSkippedDueToConflict,
    };
  });
}

export async function restoreBackupJson(
  json: string,
): Promise<BackupRestoreResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json) as unknown;
  } catch {
    throw new BackupRestoreError("تعذر قراءة الملف: محتوى JSON تالف.");
  }

  const backup = validateBackup(parsed);
  return mergeBackup(backup);
}

export async function restoreBackupFromDevice(): Promise<BackupRestoreResult | null> {
  const selection = await File.pickFileAsync({ mimeTypes: "application/json" });
  if (selection.canceled) return null;

  const content = await selection.result.text();
  return restoreBackupJson(content);
}
