import http from "node:http";
import { app } from "./app";
import { env } from "./config/env";
import { connectDb } from "./config/db";
import { initSocket } from "./sockets";

async function start() {
  await connectDb();

  const server = http.createServer(app);
  initSocket(server);

  server.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
