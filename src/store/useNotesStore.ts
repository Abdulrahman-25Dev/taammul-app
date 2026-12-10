import { create } from "zustand";
import {
  getNotes,
  initDB,
  resetToMockNotes,
  saveNotes,
  storage,
} from "../lib/db";
import type { NoteType, NoteWithTags, Tag } from "../types";

type NewNote = Omit<NoteWithTags, "id" | "createdAt" | "updatedAt"> &
  Partial<Pick<NoteWithTags, "id" | "createdAt" | "updatedAt">>;

type NotesState = {
  notes: NoteWithTags[];
  favoriteNoteIds: string[];
  loadNotes: () => void;
  addNote: (note: NewNote) => void;
  updateNote: (id: string, updates: Partial<NoteWithTags>) => void;
  deleteNote: (id: string) => void;
  toggleFavorite: (id: string) => void;
  resetNotes: () => void;
};

const FAVORITE_NOTE_IDS_KEY = "favorite_note_ids";

const getStoredFavoriteNoteIds = (): string[] => {
  const favoriteIds = storage.getString(FAVORITE_NOTE_IDS_KEY);
  if (!favoriteIds) return [];

  try {
    const parsed: unknown = JSON.parse(favoriteIds);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isValidTimestamp = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isNoteType = (value: unknown): value is NoteType =>
  value === "ayah" || value === "hadith" || value === "reflection";

const isTag = (value: unknown): value is Tag =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string";

const createUniqueId = (usedIds: Set<string>) => {
  const baseId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  let id = baseId;
  let suffix = 1;

  while (usedIds.has(id)) {
    id = `${baseId}-${suffix++}`;
  }

  usedIds.add(id);
  return id;
};

const normalizeNotes = (notes: unknown): NoteWithTags[] => {
  if (!Array.isArray(notes)) return [];

  const usedIds = new Set<string>();

  return notes.flatMap((value): NoteWithTags[] => {
    if (!isRecord(value) || typeof value.text !== "string") return [];

    const id =
      typeof value.id === "string" && value.id.trim() && !usedIds.has(value.id)
        ? value.id
        : createUniqueId(usedIds);
    usedIds.add(id);

    const now = Date.now();
    return [
      {
        id,
        text: value.text,
        type: isNoteType(value.type) ? value.type : undefined,
        ayahText:
          typeof value.ayahText === "string" ? value.ayahText : undefined,
        surahName:
          typeof value.surahName === "string" ? value.surahName : undefined,
        ayahNumber: isValidTimestamp(value.ayahNumber)
          ? value.ayahNumber
          : undefined,
        hadithText:
          typeof value.hadithText === "string" ? value.hadithText : undefined,
        hadithSource:
          typeof value.hadithSource === "string"
            ? value.hadithSource
            : undefined,
        isFavorite: value.isFavorite === true,
        createdAt: isValidTimestamp(value.createdAt) ? value.createdAt : now,
        updatedAt: isValidTimestamp(value.updatedAt) ? value.updatedAt : now,
        tags: Array.isArray(value.tags) ? value.tags.filter(isTag) : [],
      },
    ];
  });
};

export const useNotesStore = create<NotesState>((set, get) => {
  const getAvailableNotes = () => {
    const currentNotes = get().notes;
    const currentIds = new Set(currentNotes.map(({ id }) => id));
    const storedNotes = normalizeNotes(getNotes()).filter(
      ({ id }) => !currentIds.has(id),
    );
    return [...currentNotes, ...storedNotes];
  };

  return {
    notes: [],
    favoriteNoteIds: getStoredFavoriteNoteIds(),

    loadNotes: () => {
      initDB();
      const loadedNotes = normalizeNotes(getNotes());
      const storedFavoriteIds = new Set(getStoredFavoriteNoteIds());
      const favoriteNoteIds = loadedNotes
        .filter((note) => note.isFavorite || storedFavoriteIds.has(note.id))
        .map((note) => note.id);
      const favoriteIds = new Set(favoriteNoteIds);
      const notes = loadedNotes.map((note) => ({
        ...note,
        isFavorite: favoriteIds.has(note.id),
      }));
      const noteIds = new Set(notes.map(({ id }) => id));
      const validFavoriteNoteIds = favoriteNoteIds.filter((id) =>
        noteIds.has(id),
      );
      set({ notes, favoriteNoteIds: validFavoriteNoteIds });
      saveNotes(notes);
      storage.set(FAVORITE_NOTE_IDS_KEY, JSON.stringify(validFavoriteNoteIds));
    },

    addNote: (note) => {
      const currentNotes = getAvailableNotes();
      const usedIds = new Set(currentNotes.map(({ id }) => id));
      const now = Date.now();
      const newNote: NoteWithTags = {
        ...note,
        id: createUniqueId(usedIds),
        createdAt: isValidTimestamp(note.createdAt) ? note.createdAt : now,
        updatedAt: isValidTimestamp(note.updatedAt) ? note.updatedAt : now,
        tags: Array.isArray(note.tags) ? note.tags.filter(isTag) : [],
      };
      const notes = [newNote, ...currentNotes];
      set({ notes });
      saveNotes(notes);
    },

    updateNote: (id, updates) => {
      const currentNotes = getAvailableNotes();
      if (!currentNotes.some((note) => note.id === id)) return;

      const notes = currentNotes.map((note) =>
        note.id === id
          ? {
              ...note,
              ...updates,
              id: note.id,
              tags: Array.isArray(updates.tags)
                ? updates.tags.filter(isTag)
                : note.tags,
              updatedAt: Date.now(),
            }
          : note,
      );
      set({ notes });
      saveNotes(notes);
    },

    deleteNote: (id) => {
      const notes = getAvailableNotes().filter((note) => note.id !== id);
      const favoriteNoteIds = get().favoriteNoteIds.filter(
        (favoriteId) => favoriteId !== id,
      );
      set({ notes, favoriteNoteIds });
      saveNotes(notes);
      storage.set(FAVORITE_NOTE_IDS_KEY, JSON.stringify(favoriteNoteIds));
    },

    toggleFavorite: (id) => {
      if (!get().notes.some((note) => note.id === id)) return;

      const isFavorite = !get().favoriteNoteIds.includes(id);
      const favoriteNoteIds = !isFavorite
        ? get().favoriteNoteIds.filter((favoriteId) => favoriteId !== id)
        : [...get().favoriteNoteIds, id];
      const notes = get().notes.map((note) =>
        note.id === id ? { ...note, isFavorite } : note,
      );
      set({ notes, favoriteNoteIds });
      saveNotes(notes);
      storage.set(FAVORITE_NOTE_IDS_KEY, JSON.stringify(favoriteNoteIds));
    },

    resetNotes: () => {
      const notes = normalizeNotes(resetToMockNotes());
      set({ notes, favoriteNoteIds: [] });
      saveNotes(notes);
      storage.set(FAVORITE_NOTE_IDS_KEY, JSON.stringify([]));
    },
  };
});
