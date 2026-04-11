import express from "express";
import authRoutes from "./src/routes/auth.route.js";
import messageRoutes from "./src/routes/message.route.js";
import dotenv from "dotenv";
import { connectDB } from "./src/lib/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { io, server, app } from "./src/lib/Socket.js";

dotenv.config();

const normalizeOrigin = (value) => (value || "").trim().replace(/\/+$/, "");

const allowedOrigins = [
  ...(process.env.CLIENT_URL || "").split(","),
  ...(process.env.ALLOWED_ORIGINS || "").split(","),
  process.env.FRONTEND_URL || "",
]
  .map(normalizeOrigin)
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser clients or same-origin server-to-server requests.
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
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

const PORT = process.env.PORT || 5000;

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

app.get("/", (_req, res) => {
  res.status(200).json({ status: "ok", service: "chat-clone-api" });
});

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

if (process.env.VERCEL) {
  connectDB().catch((error) => {
    console.error("Database connection failed on Vercel:", error);
  });
} else {
  server.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
    await connectDB();
  });
}

export default app;
