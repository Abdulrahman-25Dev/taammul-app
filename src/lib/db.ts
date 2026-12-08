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
  return notesString ? JSON.parse(notesString) : [];
};

export const addNote = (note: NoteWithTags) => {
  const currentNotes = getNotes();
  const updatedNotes = [note, ...currentNotes];
  storage.set(NOTES_KEY, JSON.stringify(updatedNotes));
};

export const deleteNote = (id: string) => {
  const currentNotes = getNotes();
  const updatedNotes = currentNotes.filter((note) => note.id !== id);
  storage.set(NOTES_KEY, JSON.stringify(updatedNotes));
};