import {
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import type { NoteType } from "../../types";

export const notes = sqliteTable("notes", {
  id: text("id").primaryKey().notNull(),
  text: text("text").notNull(),
  type: text("type").$type<NoteType>(),
  ayahText: text("ayah_text"),
  surahName: text("surah_name"),
  ayahNumber: integer("ayah_number"),
  hadithText: text("hadith_text"),
  hadithNarrator: text("hadith_narrator"),
  hadithSource: text("hadith_source"),
  isFavorite: integer("is_favorite", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const tags = sqliteTable(
  "tags",
  {
    id: text("id").primaryKey().notNull(),
    name: text("name").notNull(),
  },
  (table) => [uniqueIndex("tags_name_unique").on(table.name)],
);

export const noteTags = sqliteTable(
  "note_tags",
  {
    noteId: text("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.noteId, table.tagId] })],
);
