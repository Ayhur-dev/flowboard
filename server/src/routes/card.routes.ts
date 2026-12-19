import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import { validate } from "../middleware/validate";
import { cardParams } from "../validators/common";
import {
  moveCardSchema,
  updateCardSchema,
} from "../validators/card.validators";
import * as cards from "../controllers/card.controller";

export const cardRouter = Router();

cardRouter.use(requireAuth);

cardRouter.patch(
  "/:cardId",
  validate(cardParams, "params"),
  validate(updateCardSchema),
  cards.update,
);
cardRouter.patch(
  "/:cardId/move",
  validate(cardParams, "params"),
  validate(moveCardSchema),
  cards.move,
);
cardRouter.delete("/:cardId", validate(cardParams, "params"), cards.destroy);
