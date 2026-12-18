import { NextFunction, Request, Response } from "express";
import { cookieName, verifyToken } from "../utils/token";
import { AppError } from "../utils/AppError";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[cookieName];

  if (!token) {
    return next(new AppError(401, "Not authenticated"));
  }

  try {
    req.userId = verifyToken(token);
  } catch {
    return next(new AppError(401, "Not authenticated"));
  }

  next();
}
