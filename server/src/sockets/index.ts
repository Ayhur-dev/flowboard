import { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { env } from "../config/env";
import { getBoardForUser } from "../services/permissions";
import { parseCookies } from "../utils/cookies";
import { cookieName, verifyToken } from "../utils/token";
import { objectId } from "../validators/common";

type Ack = (reply: { ok: boolean; error?: string }) => void;

let io: Server | null = null;

const boardRoom = (boardId: string) => `board:${boardId}`;
const userRoom = (userId: string) => `user:${userId}`;

export function initSocket(server: HttpServer) {
  io = new Server(server, {
    cors: { origin: env.CLIENT_ORIGIN, credentials: true },
  });

  io.use((socket, next) => {
    const token = parseCookies(socket.handshake.headers.cookie)[cookieName];
    if (!token) {
      return next(new Error("Not authenticated"));
    }

    try {
      socket.data.userId = verifyToken(token);
      next();
    } catch {
      next(new Error("Not authenticated"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(userRoom(socket.data.userId));

    socket.on("board:join", async (boardId: unknown, ack?: Ack) => {
      const parsed = objectId.safeParse(boardId);
      if (!parsed.success) {
        return ack?.({ ok: false, error: "Invalid id" });
      }

      try {
        await getBoardForUser(parsed.data, socket.data.userId, "viewer");
        await socket.join(boardRoom(parsed.data));
        ack?.({ ok: true });
      } catch {
        ack?.({ ok: false, error: "Board not found" });
      }
    });

    socket.on("board:leave", async (boardId: unknown, ack?: Ack) => {
      const parsed = objectId.safeParse(boardId);
      if (parsed.success) {
        await socket.leave(boardRoom(parsed.data));
      }
      ack?.({ ok: true });
    });
  });

  return io;
}

export function emitToBoard(
  boardId: string,
  event: string,
  payload: unknown,
  exceptSocketId?: string,
) {
  if (!io) return;

  const target = io.to(boardRoom(boardId));
  (exceptSocketId ? target.except(exceptSocketId) : target).emit(
    event,
    payload,
  );
}

export function emitToUser(userId: string, event: string, payload: unknown) {
  io?.to(userRoom(userId)).emit(event, payload);
}

export function kickFromBoard(boardId: string, userId: string) {
  if (!io) return;

  io.to(userRoom(userId)).emit("board:access-revoked", { boardId });
  io.in(userRoom(userId)).socketsLeave(boardRoom(boardId));
}

export function closeBoardRoom(boardId: string) {
  io?.in(boardRoom(boardId)).socketsLeave(boardRoom(boardId));
}
