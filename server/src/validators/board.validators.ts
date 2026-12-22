import { z } from "zod";

export const BACKGROUND_IDS = [
  "default",
  "aurora",
  "dusk",
  "ocean",
  "forest",
  "ember",
  "slate",
  "candy",
  "photo-mountains",
  "photo-ocean",
  "photo-city",
  "photo-forest",
  "photo-desert",
  "photo-stars",
] as const;

const role = z.enum(["admin", "member", "viewer"]);

export const createBoardSchema = z.object({
  title: z.string().trim().min(1).max(100),
});

export const updateBoardSchema = createBoardSchema;

export const updateBackgroundSchema = z.object({
  background: z.enum(BACKGROUND_IDS),
});

export const addMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: role.default("member"),
});

export const updateMemberSchema = z.object({ role });

export type CreateBoardInput = z.infer<typeof createBoardSchema>;
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;
export type UpdateBackgroundInput = z.infer<typeof updateBackgroundSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
