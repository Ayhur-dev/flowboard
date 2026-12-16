import { Schema, model, InferSchemaType } from "mongoose";

const listSchema = new Schema(
  {
    board: {
      type: Schema.Types.ObjectId,
      ref: "Board",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    position: { type: Number, required: true },
  },
  { timestamps: true },
);

listSchema.index({ board: 1, position: 1 });

export type ListDoc = InferSchemaType<typeof listSchema>;
export const List = model("List", listSchema);
