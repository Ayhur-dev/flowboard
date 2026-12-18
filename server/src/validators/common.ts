import { z } from "zod";

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const boardParams = z.object({ boardId: objectId });

export const memberParams = z.object({ boardId: objectId, userId: objectId });
