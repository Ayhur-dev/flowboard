import { Request, Response } from "express";
import {
  addBoardMember,
  createBoard,
  deleteBoard,
  getBoard,
  listBoards,
  removeBoardMember,
  renameBoard,
  setBackground,
  updateBoardMemberRole,
} from "../services/board.service";
import { currentUserId, getParam, socketId } from "../utils/params";
import {
  closeBoardRoom,
  emitToBoard,
  emitToUser,
  kickFromBoard,
} from "../sockets";

export async function create(req: Request, res: Response) {
  const board = await createBoard(currentUserId(req), req.body);
  res.status(201).json({ board });
}

export async function list(req: Request, res: Response) {
  const boards = await listBoards(currentUserId(req));
  res.json({ boards });
}

export async function show(req: Request, res: Response) {
  const board = await getBoard(getParam(req, "boardId"), currentUserId(req));
  res.json({ board });
}

export async function rename(req: Request, res: Response) {
  const boardId = getParam(req, "boardId");
  const board = await renameBoard(boardId, currentUserId(req), req.body);
  emitToBoard(
    boardId,
    "board:updated",
    { boardId, title: board.title },
    socketId(req),
  );
  res.json({ board });
}

export async function background(req: Request, res: Response) {
  const boardId = getParam(req, "boardId");
  const board = await setBackground(boardId, currentUserId(req), req.body);
  emitToBoard(
    boardId,
    "board:background",
    { boardId, background: board.background },
    socketId(req),
  );
  res.json({ board });
}

export async function destroy(req: Request, res: Response) {
  const boardId = getParam(req, "boardId");
  await deleteBoard(boardId, currentUserId(req));
  emitToBoard(boardId, "board:deleted", { boardId }, socketId(req));
  closeBoardRoom(boardId);
  res.json({ message: "Board deleted" });
}

export async function addMember(req: Request, res: Response) {
  const boardId = getParam(req, "boardId");
  const member = await addBoardMember(boardId, currentUserId(req), req.body);
  emitToBoard(boardId, "member:added", { boardId, member }, socketId(req));
  emitToUser(member.id, "board:added", { boardId });
  res.status(201).json({ member });
}

export async function updateMemberRole(req: Request, res: Response) {
  const boardId = getParam(req, "boardId");
  const member = await updateBoardMemberRole(
    boardId,
    currentUserId(req),
    getParam(req, "userId"),
    req.body,
  );
  emitToBoard(boardId, "member:updated", { boardId, member }, socketId(req));
  res.json({ member });
}

export async function removeMember(req: Request, res: Response) {
  const boardId = getParam(req, "boardId");
  const userId = getParam(req, "userId");
  await removeBoardMember(boardId, currentUserId(req), userId);
  emitToBoard(boardId, "member:removed", { boardId, userId }, socketId(req));
  kickFromBoard(boardId, userId);
  res.json({ message: "Member removed" });
}
