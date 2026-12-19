import { z } from "zod";
import { objectId } from "./common";

export const createListSchema = z.object({
  title: z.string().trim().min(1).max(100),
});

export const renameListSchema = createListSchema;

export const moveListSchema = z.object({
  prevId: objectId.nullable().optional(),
  nextId: objectId.nullable().optional(),
});

export type CreateListInput = z.infer<typeof createListSchema>;
export type RenameListInput = z.infer<typeof renameListSchema>;
export type MoveListInput = z.infer<typeof moveListSchema>;
