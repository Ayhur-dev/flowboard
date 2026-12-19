import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import { validate } from "../middleware/validate";
import { listParams } from "../validators/common";
import {
  moveListSchema,
  renameListSchema,
} from "../validators/list.validators";
import { createCardSchema } from "../validators/card.validators";
import * as lists from "../controllers/list.controller";
import * as cards from "../controllers/card.controller";

export const listRouter = Router();

listRouter.use(requireAuth);

listRouter.patch(
  "/:listId",
  validate(listParams, "params"),
  validate(renameListSchema),
  lists.rename,
);
listRouter.patch(
  "/:listId/move",
  validate(listParams, "params"),
  validate(moveListSchema),
  lists.move,
);
listRouter.delete("/:listId", validate(listParams, "params"), lists.destroy);
listRouter.post(
  "/:listId/cards",
  validate(listParams, "params"),
  validate(createCardSchema),
  cards.add,
);
