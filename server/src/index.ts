import http from "node:http";
import { Server } from "socket.io";
import { app } from "./app";
import { env } from "./config/env";
import { connectDb } from "./config/db";

async function start() {
  await connectDb();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: env.CLIENT_ORIGIN, credentials: true },
  });

  io.on("connection", (socket) => {
    console.log("socket connected", socket.id);
  });

  server.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});