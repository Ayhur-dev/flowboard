import { Request, Response } from "express";
import { getUserById, loginUser, registerUser } from "../services/auth.service";
import { cookieName, cookieOptions, signToken } from "../utils/token";

export async function register(req: Request, res: Response) {
  const user = await registerUser(req.body);
  res.cookie(cookieName, signToken(user.id), cookieOptions);
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response) {
  const user = await loginUser(req.body);
  res.cookie(cookieName, signToken(user.id), cookieOptions);
  res.json({ user });
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(cookieName, cookieOptions);
  res.json({ message: "Logged out" });
}

export async function me(req: Request, res: Response) {
  const user = await getUserById(req.userId as string);
  res.json({ user });
}
