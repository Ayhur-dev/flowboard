import { Schema, model, InferSchemaType } from "mongoose";

const cardSchema = new Schema(
  {
    board: {
      type: Schema.Types.ObjectId,
      ref: "Board",
      required: true,
      index: true,
    },
    list: { type: Schema.Types.ObjectId, ref: "List", required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    position: { type: Number, required: true },
    assignees: [{ type: Schema.Types.ObjectId, ref: "User" }],
    labels: [{ type: String, trim: true, maxlength: 30 }],
    dueDate: { type: Date },
  },
  { timestamps: true },
);

cardSchema.index({ list: 1, position: 1 });

export type CardDoc = InferSchemaType<typeof cardSchema>;
export const Card = model("Card", cardSchema);
