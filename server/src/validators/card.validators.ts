import { z } from "zod";
import { objectId } from "./common";

export const createCardSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(5000).optional(),
});

export const updateCardSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().max(5000).optional(),
    labels: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
    dueDate: z.coerce.date().nullable().optional(),
    assignees: z.array(objectId).max(20).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "Nothing to update");

export const moveCardSchema = z.object({
  listId: objectId,
  prevId: objectId.nullable().optional(),
  nextId: objectId.nullable().optional(),
});

export type CreateCardInput = z.infer<typeof createCardSchema>;
export type UpdateCardInput = z.infer<typeof updateCardSchema>;
export type MoveCardInput = z.infer<typeof moveCardSchema>;
