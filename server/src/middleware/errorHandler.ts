import { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, "Route not found"));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res
      .status(err.statusCode)
      .json({ message: err.message, details: err.details });
    return;
  }

  if (err?.code === 11000) {
    res.status(409).json({ message: "Already exists" });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
};
