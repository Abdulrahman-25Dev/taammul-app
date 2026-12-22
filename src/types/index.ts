export type Tag = {
  id: string;
  name: string;
};

export type NoteType = "ayah" | "hadith" | "reflection";

export type Note = {
  id: string;
  text: string;
  type?: NoteType;
  ayahText?: string;
  surahName?: string;
  ayahNumber?: number;
  hadithText?: string;
  hadithNarrator?: string;
  hadithSource?: string;
  isFavorite?: boolean;
  createdAt: number;
  updatedAt: number;
};

export type NoteWithTags = Note & {
  tags: Tag[];
};
