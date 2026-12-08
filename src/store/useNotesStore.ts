import { create } from 'zustand';
import { getNotes, addNote as dbAddNote, deleteNote as dbDeleteNote, initDB, resetToMockNotes } from '../lib/db';
import { NoteWithTags } from '../types';

type NotesState = {
  notes: NoteWithTags[];
  loadNotes: () => void;
  addNote: (note: NoteWithTags) => void;
  deleteNote: (id: string) => void;
};

export const useNotesStore = create<NotesState>((set) => ({
  notes: [],
  
  loadNotes: () => {
    initDB();
    const notes = getNotes();
    set({ notes });
  },

  addNote: (note) => {
    dbAddNote(note);
    set((state) => ({ notes: [note, ...state.notes] }));
  },

  deleteNote: (id) => {
    dbDeleteNote(id);
    set((state) => ({ notes: state.notes.filter(n => n.id !== id) }));
  },

  resetNotes: () => {
  const notes = resetToMockNotes();
  set({ notes });
},
}));