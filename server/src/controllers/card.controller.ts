import { Request, Response } from "express";
import * as cardService from "../services/card.service";
import { currentUserId, getParam, socketId } from "../utils/params";
import { emitToBoard } from "../sockets";

export async function add(req: Request, res: Response) {
  const card = await cardService.createCard(
    getParam(req, "listId"),
    currentUserId(req),
    req.body,
  );
  emitToBoard(card.board, "card:created", { card }, socketId(req));
  res.status(201).json({ card });
}

export async function update(req: Request, res: Response) {
  const card = await cardService.updateCard(
    getParam(req, "cardId"),
    currentUserId(req),
    req.body,
  );
  emitToBoard(card.board, "card:updated", { card }, socketId(req));
  res.json({ card });
}

export async function move(req: Request, res: Response) {
  const card = await cardService.moveCard(
    getParam(req, "cardId"),
    currentUserId(req),
    req.body,
  );
  emitToBoard(card.board, "card:moved", { card }, socketId(req));
  res.json({ card });
}

export async function destroy(req: Request, res: Response) {
  const deleted = await cardService.deleteCard(
    getParam(req, "cardId"),
    currentUserId(req),
  );
  emitToBoard(deleted.board, "card:deleted", deleted, socketId(req));
  res.json({ message: "Card deleted" });
}
