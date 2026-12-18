import { Board } from "../models/Board";
import { AppError } from "../utils/AppError";

const rank = { viewer: 1, member: 2, admin: 3 } as const;

export type Role = keyof typeof rank;

export async function getBoardForUser(
  boardId: string,
  userId: string,
  minRole: Role = "viewer",
) {
  const board = await Board.findById(boardId);
  const membership = board?.members.find(
    (member) => member.user.toString() === userId,
  );

  if (!board || !membership) {
    throw new AppError(404, "Board not found");
  }

  const role = membership.role as Role;

  if (rank[role] < rank[minRole]) {
    throw new AppError(403, "You do not have permission to do this");
  }

  return { board, role };
}
