import { Request } from "express";

export function getParam(req: Request, name: string): string {
  const value = req.params[name];
  return Array.isArray(value) ? value[0] : value;
}

export function currentUserId(req: Request): string {
  return req.userId as string;
}

export function socketId(req: Request): string | undefined {
  const value = req.headers["x-socket-id"];
  return typeof value === "string" ? value : undefined;
}
