import { Schema, model, InferSchemaType } from "mongoose";

const memberSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: {
      type: String,
      enum: ["admin", "member", "viewer"],
      default: "member",
    },
  },
  { _id: false },
);

const boardSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    background: { type: String, default: "default" },
    members: { type: [memberSchema], default: [] },
  },
  { timestamps: true },
);

boardSchema.index({ "members.user": 1 });

export type BoardDoc = InferSchemaType<typeof boardSchema>;
export const Board = model("Board", boardSchema);
