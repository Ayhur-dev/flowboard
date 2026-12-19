import { Request, Response } from "express";
import * as listService from "../services/list.service";
import { currentUserId, getParam } from "../utils/params";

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
  res.status(201).json({ list });
}

export async function rename(req: Request, res: Response) {
  const list = await listService.renameList(
    getParam(req, "listId"),
    currentUserId(req),
    req.body,
  );
  res.json({ list });
}

export async function move(req: Request, res: Response) {
  const list = await listService.moveList(
    getParam(req, "listId"),
    currentUserId(req),
    req.body,
  );
  res.json({ list });
}

export async function destroy(req: Request, res: Response) {
  await listService.deleteList(getParam(req, "listId"), currentUserId(req));
  res.json({ message: "List deleted" });
}
