import { z } from "zod";

const role = z.enum(["admin", "member", "viewer"]);

export const createBoardSchema = z.object({
  title: z.string().trim().min(1).max(100),
});

export const updateBoardSchema = createBoardSchema;

export const addMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: role.default("member"),
});

export const updateMemberSchema = z.object({ role });

export type CreateBoardInput = z.infer<typeof createBoardSchema>;
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
