import { createMMKV } from 'react-native-mmkv';
import { NoteWithTags } from '../types';
import { MOCK_NOTES } from './mockData';

export const storage = createMMKV({ id: 'taammul-storage' });

const NOTES_KEY = 'notes';

export const initDB = () => {
  const hasInitialized = storage.getBoolean('db_initialized');
  if (!hasInitialized) {
    storage.set(NOTES_KEY, JSON.stringify(MOCK_NOTES));
    storage.set('db_initialized', true);
  }
};

export const resetToMockNotes = (): NoteWithTags[] => {
  storage.set(NOTES_KEY, JSON.stringify(MOCK_NOTES));
  storage.set('db_initialized', true);
  return MOCK_NOTES;
};

export const getNotes = (): NoteWithTags[] => {
  const notesString = storage.getString(NOTES_KEY);
  if (!notesString) return [];

  try {
    const notes: unknown = JSON.parse(notesString);
    if (Array.isArray(notes)) return notes as NoteWithTags[];

    console.error('Stored notes data is not an array.');
  } catch (error) {
    console.error('Failed to parse stored notes data.', error);
  }

  return [];
};

export const saveNotes = (notes: NoteWithTags[]) => {
  storage.set(NOTES_KEY, JSON.stringify(notes));
};

export const addNote = (note: NoteWithTags) => {
  const currentNotes = getNotes();
  const updatedNotes = [note, ...currentNotes];
  saveNotes(updatedNotes);
};

export const deleteNote = (id: string) => {
  const currentNotes = getNotes();
  const updatedNotes = currentNotes.filter((note) => note.id !== id);
  saveNotes(updatedNotes);
};