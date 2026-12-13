import { asc, eq } from "drizzle-orm";
import type { Tag } from "../types";
import { db, initializeDatabase } from "../lib/db/index";
import { noteTags, tags } from "../lib/db/schema";

export async function getAllTags(): Promise<Tag[]> {
  await initializeDatabase();
  return db.select().from(tags).orderBy(asc(tags.name));
}

export async function createTag(tag: Tag): Promise<Tag> {
  await initializeDatabase();
  const name = tag.name.trim();
  if (!name) throw new Error("A tag name is required.");

  return db.transaction(async (tx) => {
    const [existingName] = await tx
      .select()
      .from(tags)
      .where(eq(tags.name, name))
      .limit(1);
    if (existingName) return existingName;

    let id = tag.id;
    let suffix = 1;
    let [existingId] = await tx
      .select({ id: tags.id })
      .from(tags)
      .where(eq(tags.id, id))
      .limit(1);
    while (existingId) {
      id = `${tag.id}-${suffix}`;
      suffix += 1;
      [existingId] = await tx
        .select({ id: tags.id })
        .from(tags)
        .where(eq(tags.id, id))
        .limit(1);
    }

    await tx.insert(tags).values({ id, name });
    return { id, name };
  });
}

export async function updateTag(
  id: string,
  updates: Partial<Pick<Tag, "name">>,
): Promise<Tag | undefined> {
  await initializeDatabase();
  if (updates.name !== undefined) {
    const name = updates.name.trim();
    if (!name) throw new Error("A tag name is required.");
    await db.update(tags).set({ name }).where(eq(tags.id, id));
  }

  const [updatedTag] = await db
    .select()
    .from(tags)
    .where(eq(tags.id, id))
    .limit(1);
  return updatedTag;
}

export async function deleteTag(id: string): Promise<void> {
  await initializeDatabase();
  await db.transaction(async (tx) => {
    await tx.delete(noteTags).where(eq(noteTags.tagId, id));
    await tx.delete(tags).where(eq(tags.id, id));
  });
}
