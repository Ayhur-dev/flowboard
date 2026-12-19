import { Request, Response } from "express";
import * as listService from "../services/list.service";
import { currentUserId, getParam, socketId } from "../utils/params";
import { emitToBoard } from "../sockets";

export async function content(req: Request, res: Response) {
  const data = await listService.getBoardContent(
    getParam(req, "boardId"),
    currentUserId(req),
  );
  res.json(data);
}

export async function add(req: Request, res: Response) {
  const list = await listService.createList(
    getParam(req, "boardId"),
    currentUserId(req),
    req.body,
  );
  emitToBoard(list.board, "list:created", { list }, socketId(req));
  res.status(201).json({ list });
}

export async function rename(req: Request, res: Response) {
  const list = await listService.renameList(
    getParam(req, "listId"),
    currentUserId(req),
    req.body,
  );
  emitToBoard(list.board, "list:updated", { list }, socketId(req));
  res.json({ list });
}

export async function move(req: Request, res: Response) {
  const list = await listService.moveList(
    getParam(req, "listId"),
    currentUserId(req),
    req.body,
  );
  emitToBoard(list.board, "list:moved", { list }, socketId(req));
  res.json({ list });
}

export async function destroy(req: Request, res: Response) {
  const deleted = await listService.deleteList(
    getParam(req, "listId"),
    currentUserId(req),
  );
  emitToBoard(deleted.board, "list:deleted", deleted, socketId(req));
  res.json({ message: "List deleted" });
}
