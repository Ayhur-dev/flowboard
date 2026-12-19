import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env";
import { authRouter } from "./routes/auth.routes";
import { boardRouter } from "./routes/board.routes";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { listRouter } from "./routes/list.routes";
import { cardRouter } from "./routes/card.routes";

export const app = express();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use("/api/lists", listRouter);
app.use("/api/cards", cardRouter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authLimiter, authRouter);
app.use("/api/boards", boardRouter);

app.use(notFound);
app.use(errorHandler);
