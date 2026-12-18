import { Request, Response } from "express";
import {
  addBoardMember,
  createBoard,
  deleteBoard,
  getBoard,
  listBoards,
  removeBoardMember,
  renameBoard,
  updateBoardMemberRole,
} from "../services/board.service";
import { getParam } from "../utils/params";

const currentUser = (req: Request) => req.userId as string;

export async function create(req: Request, res: Response) {
  const board = await createBoard(currentUser(req), req.body);
  res.status(201).json({ board });
}

export async function list(req: Request, res: Response) {
  const boards = await listBoards(currentUser(req));
  res.json({ boards });
}

export async function show(req: Request, res: Response) {
  const board = await getBoard(getParam(req, "boardId"), currentUser(req));
  res.json({ board });
}

export async function rename(req: Request, res: Response) {
  const board = await renameBoard(
    getParam(req, "boardId"),
    currentUser(req),
    req.body,
  );
  res.json({ board });
}

export async function destroy(req: Request, res: Response) {
  await deleteBoard(getParam(req, "boardId"), currentUser(req));
  res.json({ message: "Board deleted" });
}

export async function addMember(req: Request, res: Response) {
  const member = await addBoardMember(
    getParam(req, "boardId"),
    currentUser(req),
    req.body,
  );
  res.status(201).json({ member });
}

export async function updateMemberRole(req: Request, res: Response) {
  const member = await updateBoardMemberRole(
    getParam(req, "boardId"),
    currentUser(req),
    getParam(req, "userId"),
    req.body,
  );
  res.json({ member });
}

export async function removeMember(req: Request, res: Response) {
  await removeBoardMember(
    getParam(req, "boardId"),
    currentUser(req),
    getParam(req, "userId"),
  );
  res.json({ message: "Member removed" });
}
