import { Request, Response } from "express";
import * as cardService from "../services/card.service";
import { currentUserId, getParam } from "../utils/params";

export async function add(req: Request, res: Response) {
  const card = await cardService.createCard(
    getParam(req, "listId"),
    currentUserId(req),
    req.body,
  );
  res.status(201).json({ card });
}

export async function update(req: Request, res: Response) {
  const card = await cardService.updateCard(
    getParam(req, "cardId"),
    currentUserId(req),
    req.body,
  );
  res.json({ card });
}

export async function move(req: Request, res: Response) {
  const card = await cardService.moveCard(
    getParam(req, "cardId"),
    currentUserId(req),
    req.body,
  );
  res.json({ card });
}

export async function destroy(req: Request, res: Response) {
  await cardService.deleteCard(getParam(req, "cardId"), currentUserId(req));
  res.json({ message: "Card deleted" });
}
