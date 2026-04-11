import { Server } from "socket.io";
import http from "http";
import express from "express";

const normalizeOrigin = (value) => (value || "").trim().replace(/\/+$/, "");

const allowedOrigins = [
  ...(process.env.CLIENT_URL || "").split(","),
  ...(process.env.ALLOWED_ORIGINS || "").split(","),
  process.env.FRONTEND_URL || "",
]
  .map(normalizeOrigin)
  .filter(Boolean);

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const normalizedRequestOrigin = normalizeOrigin(origin);
      if (
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(normalizedRequestOrigin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  },
});

export function getReceiverSocketId(userId) {
  return usersSocketMap[userId];
}

// used to store online users {userId: socketId}
const usersSocketMap = {};

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId) {
    usersSocketMap[userId] = socket.id;
  }

  // io.emit() will send events to all connected clients
  io.emit("onlineUsers", Object.keys(usersSocketMap));

  console.log("a user connected", socket.id);

  socket.on("disconnect", () => {
    console.log("user disconnected", socket.id);
    // remove user from online users map
    delete usersSocketMap[userId];
    io.emit("onlineUsers", Object.keys(usersSocketMap));
  });
});

export { io, server, app };
