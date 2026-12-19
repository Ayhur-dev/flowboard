import { io } from "socket.io-client";

const base = "http://localhost:4000";
const [email, password, boardId] = process.argv.slice(2);

const res = await fetch(`${base}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});

if (!res.ok) {
  console.error("Login failed", res.status);
  process.exit(1);
}

const cookie = res.headers
  .getSetCookie()
  .map((entry) => entry.split(";")[0])
  .join("; ");

const socket = io(base, { extraHeaders: { cookie } });

socket.on("connect", () => {
  console.log("connected", socket.id);
  socket.emit("board:join", boardId, (reply) => console.log("join:", reply));
});

socket.on("connect_error", (err) =>
  console.error("connect error:", err.message),
);
socket.onAny((event, payload) => console.log(event, JSON.stringify(payload)));
