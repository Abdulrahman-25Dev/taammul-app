import { create } from "zustand";
import {
  deleteNote as deleteNoteFromRepository,
  getAllNotes,
  clearAllNotes,
  updateNote as updateNoteInRepository,
  createNote as createNoteInRepository,
} from "../repositories/notes.repository";
import { toggleFavorite as toggleFavoriteInRepository } from "../repositories/favorites.repository";
import { initializeDatabase } from "../lib/db/index";
import type { NoteWithTags } from "../types";

type NewNote = Omit<NoteWithTags, "id" | "createdAt" | "updatedAt"> &
  Partial<Pick<NoteWithTags, "id" | "createdAt" | "updatedAt">>;

type NotesState = {
  notes: NoteWithTags[];
  favoriteNoteIds: string[];
  loading: boolean;
  error: string | null;
  loadNotes: () => Promise<void>;
  refreshNotes: () => Promise<void>;
  addNote: (note: NewNote) => Promise<void>;
  updateNote: (id: string, updates: Partial<NoteWithTags>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  resetNotes: () => Promise<void>;
};

const errorMessage = (error: unknown): string =>
  error instanceof Error
    ? error.message
    : "An unexpected database error occurred.";

const withFavoriteIds = (notes: NoteWithTags[]) => ({
  notes,
  favoriteNoteIds: notes
    .filter((note) => note.isFavorite)
    .map((note) => note.id),
});

export const useNotesStore = create<NotesState>((set, get) => {
  const runMutation = async <T>(operation: () => Promise<T>): Promise<T> => {
    set({ error: null });
    try {
      return await operation();
    } catch (error) {
      set({ error: errorMessage(error) });
      throw error;
    }
  };

  return {
    notes: [],
    favoriteNoteIds: [],
    loading: false,
    error: null,

    loadNotes: async () => {
      set({ loading: true, error: null });
      try {
        await initializeDatabase();
        const notes = await getAllNotes();
        set(withFavoriteIds(notes));
      } catch (error) {
        const message = errorMessage(error);
        set({ error: message });
        console.error("Failed to load notes from SQLite.", error);
      } finally {
        set({ loading: false });
      }
    },

    refreshNotes: async () => {
      await get().loadNotes();
      const error = get().error;
      if (error) throw new Error(error);
    },

    addNote: (input) =>
      runMutation(async () => {
        await initializeDatabase();
        const note = await createNoteInRepository(input);
        const notes = [
          note,
          ...get().notes.filter((existing) => existing.id !== note.id),
        ];
        set(withFavoriteIds(notes));
      }),

    updateNote: (id, updates) =>
      runMutation(async () => {
        await initializeDatabase();
        const updatedNote = await updateNoteInRepository(id, updates);
        if (!updatedNote) return;

        const currentNotes = get().notes;
        const hasNote = currentNotes.some((note) => note.id === id);
        const notes = hasNote
          ? currentNotes.map((note) => (note.id === id ? updatedNote : note))
          : [updatedNote, ...currentNotes];
        set(withFavoriteIds(notes));
      }),

    deleteNote: (id) =>
      runMutation(async () => {
        await initializeDatabase();
        await deleteNoteFromRepository(id);
        set(withFavoriteIds(get().notes.filter((note) => note.id !== id)));
      }),

    toggleFavorite: (id) =>
      runMutation(async () => {
        await initializeDatabase();
        const isFavorite = await toggleFavoriteInRepository(id);
        if (isFavorite === undefined) return;

        const notes = get().notes.map((note) =>
          note.id === id
            ? { ...note, isFavorite, updatedAt: Date.now() }
            : note,
        );
        set(withFavoriteIds(notes));
      }),

    resetNotes: () =>
      runMutation(async () => {
        await initializeDatabase();
        await clearAllNotes();
        set(withFavoriteIds([]));
      }),
  };
});
