import { Types } from "mongoose";
import { Board } from "../models/Board";
import { Card } from "../models/Card";
import { List } from "../models/List";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";
import { getBoardForUser, Role } from "./permissions";
import {
  AddMemberInput,
  CreateBoardInput,
  UpdateBackgroundInput,
  UpdateBoardInput,
  UpdateMemberInput,
} from "../validators/board.validators";

function summary(
  board: { id: string; title: string; background?: string | null },
  role: Role,
) {
  return {
    id: board.id,
    title: board.title,
    background: board.background ?? "default",
    role,
  };
}

export async function createBoard(userId: string, input: CreateBoardInput) {
  const board = await Board.create({
    title: input.title,
    owner: userId,
    members: [{ user: userId, role: "admin" }],
  });
  return summary(board, "admin");
}

export async function listBoards(userId: string) {
  const boards = await Board.find({ "members.user": userId }).sort({
    updatedAt: -1,
  });

  return boards.map((board) => {
    const membership = board.members.find(
      (member) => member.user.toString() === userId,
    );
    return summary(board, membership?.role as Role);
  });
}

export async function getBoard(boardId: string, userId: string) {
  const { board, role } = await getBoardForUser(boardId, userId);

  const users = await User.find({
    _id: { $in: board.members.map((member) => member.user) },
  });
  const usersById = new Map(
    users.map((user): [string, typeof user] => [user.id, user]),
  );

  const members = board.members.map((member) => {
    const user = usersById.get(member.user.toString());
    return {
      id: member.user.toString(),
      name: user?.name ?? "Unknown",
      email: user?.email ?? "",
      role: member.role,
    };
  });

  return { ...summary(board, role), owner: board.owner.toString(), members };
}

export async function renameBoard(
  boardId: string,
  userId: string,
  input: UpdateBoardInput,
) {
  const { board, role } = await getBoardForUser(boardId, userId, "admin");
  board.title = input.title;
  await board.save();
  return summary(board, role);
}

export async function deleteBoard(boardId: string, userId: string) {
  const { board } = await getBoardForUser(boardId, userId, "admin");

  if (board.owner.toString() !== userId) {
    throw new AppError(403, "Only the owner can delete this board");
  }

  await Promise.all([
    Card.deleteMany({ board: board._id }),
    List.deleteMany({ board: board._id }),
    Board.deleteOne({ _id: board._id }),
  ]);
}

export async function addBoardMember(
  boardId: string,
  userId: string,
  input: AddMemberInput,
) {
  const { board } = await getBoardForUser(boardId, userId, "admin");

  const user = await User.findOne({ email: input.email });
  if (!user) {
    throw new AppError(404, "No user found with that email");
  }

  const result = await Board.updateOne(
    { _id: board._id, "members.user": { $ne: user._id } },
    { $push: { members: { user: user._id, role: input.role } } },
  );

  if (result.modifiedCount === 0) {
    throw new AppError(409, "User is already a member");
  }

  return { id: user.id, name: user.name, email: user.email, role: input.role };
}

export async function updateBoardMemberRole(
  boardId: string,
  userId: string,
  targetUserId: string,
  input: UpdateMemberInput,
) {
  const { board } = await getBoardForUser(boardId, userId, "admin");

  if (board.owner.toString() === targetUserId) {
    throw new AppError(400, "The owner's role cannot be changed");
  }

  const result = await Board.updateOne(
    { _id: board._id, "members.user": targetUserId },
    { $set: { "members.$.role": input.role } },
  );

  if (result.matchedCount === 0) {
    throw new AppError(404, "Member not found");
  }

  return { id: targetUserId, role: input.role };
}

export async function removeBoardMember(
  boardId: string,
  userId: string,
  targetUserId: string,
) {
  const isSelf = targetUserId === userId;
  const { board } = await getBoardForUser(
    boardId,
    userId,
    isSelf ? "viewer" : "admin",
  );

  if (board.owner.toString() === targetUserId) {
    throw new AppError(400, "The owner cannot be removed");
  }

  const targetId = new Types.ObjectId(targetUserId);

  const result = await Board.updateOne(
    { _id: board._id, "members.user": targetId },
    { $pull: { members: { user: targetId } } },
  );

  if (result.modifiedCount === 0) {
    throw new AppError(404, "Member not found");
  }

  await Card.updateMany(
    { board: board._id },
    { $pull: { assignees: targetId } },
  );
}

export async function setBackground(
  boardId: string,
  userId: string,
  input: UpdateBackgroundInput
) {
  const { board, role } = await getBoardForUser(boardId, userId, "admin");
  board.background = input.background;
  await board.save();
  return summary(board, role);
}
