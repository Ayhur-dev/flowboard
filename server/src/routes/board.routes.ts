import * as lists from "../controllers/list.controller";
import { createListSchema } from "../validators/list.validators";
import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import { validate } from "../middleware/validate";
import { boardParams, memberParams } from "../validators/common";
import {
  addMemberSchema,
  createBoardSchema,
  updateBoardSchema,
  updateMemberSchema,
} from "../validators/board.validators";
import {
  addMember,
  create,
  destroy,
  list,
  removeMember,
  rename,
  show,
  updateMemberRole,
} from "../controllers/board.controller";

export const boardRouter = Router();

boardRouter.use(requireAuth);

boardRouter.post("/", validate(createBoardSchema), create);
boardRouter.get("/", list);
boardRouter.get("/:boardId", validate(boardParams, "params"), show);
boardRouter.patch(
  "/:boardId",
  validate(boardParams, "params"),
  validate(updateBoardSchema),
  rename,
);
boardRouter.delete("/:boardId", validate(boardParams, "params"), destroy);

boardRouter.post(
  "/:boardId/members",
  validate(boardParams, "params"),
  validate(addMemberSchema),
  addMember,
);
boardRouter.patch(
  "/:boardId/members/:userId",
  validate(memberParams, "params"),
  validate(updateMemberSchema),
  updateMemberRole,
);
boardRouter.delete(
  "/:boardId/members/:userId",
  validate(memberParams, "params"),
  removeMember,
);

boardRouter.get(
  "/:boardId/content",
  validate(boardParams, "params"),
  lists.content
);
boardRouter.post(
  "/:boardId/lists",
  validate(boardParams, "params"),
  validate(createListSchema),
  lists.add
);
