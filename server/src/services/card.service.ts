import { Types } from "mongoose";
import { Card } from "../models/Card";
import { List } from "../models/List";
import { AppError } from "../utils/AppError";
import { toCard } from "../utils/serializers";
import { getBoardForUser, Role } from "./permissions";
import { endPosition, POSITION_GAP, resolvePosition } from "./position";
import {
  CreateCardInput,
  MoveCardInput,
  UpdateCardInput,
} from "../validators/card.validators";

async function loadCard(cardId: string, userId: string, minRole: Role) {
  const card = await Card.findById(cardId);
  if (!card) {
    throw new AppError(404, "Card not found");
  }
  const { board } = await getBoardForUser(
    card.board.toString(),
    userId,
    minRole,
  );
  return { card, board };
}

async function rebalanceCards(listId: Types.ObjectId) {
  const cards = await Card.find({ list: listId })
    .sort({ position: 1 })
    .select("_id");
  if (cards.length === 0) return;

  await Card.bulkWrite(
    cards.map((card, index) => ({
      updateOne: {
        filter: { _id: card._id },
        update: { $set: { position: (index + 1) * POSITION_GAP } },
      },
    })),
  );
}

export async function createCard(
  listId: string,
  userId: string,
  input: CreateCardInput,
) {
  const list = await List.findById(listId);
  if (!list) {
    throw new AppError(404, "List not found");
  }
  await getBoardForUser(list.board.toString(), userId, "member");

  const last = await Card.findOne({ list: list._id })
    .sort({ position: -1 })
    .select("position");
  const card = await Card.create({
    board: list.board,
    list: list._id,
    title: input.title,
    description: input.description ?? "",
    position: endPosition(last?.position),
  });

  return toCard(card);
}

export async function updateCard(
  cardId: string,
  userId: string,
  input: UpdateCardInput,
) {
  const { card, board } = await loadCard(cardId, userId, "member");
  const { assignees, ...fields } = input;

  if (assignees) {
    const memberIds = new Set(
      board.members.map((member) => member.user.toString()),
    );
    if (!assignees.every((id) => memberIds.has(id))) {
      throw new AppError(400, "Assignees must be members of the board");
    }
    card.set("assignees", assignees);
  }

  card.set(fields);
  await card.save();
  return toCard(card);
}

export async function moveCard(
  cardId: string,
  userId: string,
  input: MoveCardInput,
) {
  const { card } = await loadCard(cardId, userId, "member");

  if (input.prevId === cardId || input.nextId === cardId) {
    throw new AppError(400, "A card cannot be placed next to itself");
  }

  const target = await List.findOne({ _id: input.listId, board: card.board });
  if (!target) {
    throw new AppError(404, "List not found");
  }

  const position = await resolvePosition({
    prevId: input.prevId,
    nextId: input.nextId,
    loadPosition: async (id) => {
      const neighbour = await Card.findOne({
        _id: id,
        list: target._id,
      }).select("position");
      return neighbour ? neighbour.position : null;
    },
    rebalance: () => rebalanceCards(target._id),
  });

  card.list = target._id;
  card.position = position;
  await card.save();
  return toCard(card);
}

export async function deleteCard(cardId: string, userId: string) {
  const { card } = await loadCard(cardId, userId, "member");
  await Card.deleteOne({ _id: card._id });

  return {
    id: card.id as string,
    board: card.board.toString(),
    list: card.list.toString(),
  };
}
