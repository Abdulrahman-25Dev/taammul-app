export type Tag = {
  id: string;
  name: string;
};

export type Note = {
  id: string;
  text: string;
  ayahText?: string;
  surahName?: string;
  ayahNumber?: number;
  createdAt: number;
  updatedAt: number;
};

export type NoteWithTags = Note & {
  tags: Tag[];
};