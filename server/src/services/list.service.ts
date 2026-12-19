import { Card } from "../models/Card";
import { List } from "../models/List";
import { AppError } from "../utils/AppError";
import { toCard, toList } from "../utils/serializers";
import { getBoardForUser, Role } from "./permissions";
import { endPosition, POSITION_GAP, resolvePosition } from "./position";
import {
  CreateListInput,
  MoveListInput,
  RenameListInput,
} from "../validators/list.validators";
import { Types } from "mongoose";

async function loadList(listId: string, userId: string, minRole: Role) {
  const list = await List.findById(listId);
  if (!list) {
    throw new AppError(404, "List not found");
  }
  await getBoardForUser(list.board.toString(), userId, minRole);
  return list;
}

async function rebalanceLists(boardId: Types.ObjectId) {
  const lists = await List.find({ board: boardId })
    .sort({ position: 1 })
    .select("_id");
  if (lists.length === 0) return;

  await List.bulkWrite(
    lists.map((list, index) => ({
      updateOne: {
        filter: { _id: list._id },
        update: { $set: { position: (index + 1) * POSITION_GAP } },
      },
    })),
  );
}

export async function getBoardContent(boardId: string, userId: string) {
  await getBoardForUser(boardId, userId, "viewer");

  const [lists, cards] = await Promise.all([
    List.find({ board: boardId }).sort({ position: 1 }),
    Card.find({ board: boardId }).sort({ position: 1 }),
  ]);

  const cardsByList = new Map<string, ReturnType<typeof toCard>[]>();
  for (const card of cards) {
    const key = card.list.toString();
    const group = cardsByList.get(key) ?? [];
    group.push(toCard(card));
    cardsByList.set(key, group);
  }

  return {
    lists: lists.map((list) => ({
      ...toList(list),
      cards: cardsByList.get(list.id) ?? [],
    })),
  };
}

export async function createList(
  boardId: string,
  userId: string,
  input: CreateListInput,
) {
  await getBoardForUser(boardId, userId, "member");

  const last = await List.findOne({ board: boardId })
    .sort({ position: -1 })
    .select("position");
  const list = await List.create({
    board: boardId,
    title: input.title,
    position: endPosition(last?.position),
  });

  return toList(list);
}

export async function renameList(
  listId: string,
  userId: string,
  input: RenameListInput,
) {
  const list = await loadList(listId, userId, "member");
  list.title = input.title;
  await list.save();
  return toList(list);
}

export async function moveList(
  listId: string,
  userId: string,
  input: MoveListInput,
) {
  const list = await loadList(listId, userId, "member");

  if (input.prevId === listId || input.nextId === listId) {
    throw new AppError(400, "A list cannot be placed next to itself");
  }

  list.position = await resolvePosition({
    prevId: input.prevId,
    nextId: input.nextId,
    loadPosition: async (id) => {
      const neighbour = await List.findOne({
        _id: id,
        board: list.board,
      }).select("position");
      return neighbour ? neighbour.position : null;
    },
    rebalance: () => rebalanceLists(list.board),
  });

  await list.save();
  return toList(list);
}

export async function deleteList(listId: string, userId: string) {
  const list = await loadList(listId, userId, "member");

  await Promise.all([
    Card.deleteMany({ list: list._id }),
    List.deleteOne({ _id: list._id }),
  ]);

  return { id: list.id as string, board: list.board.toString() };
}
