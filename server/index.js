import express from "express";
import authRoutes from "./src/routes/auth.route.js";
import messageRoutes from "./src/routes/message.route.js";
import dotenv from "dotenv";
import { connectDB } from "./src/lib/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { io, server, app } from "./src/lib/Socket.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

dotenv.config();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

const clientDistCandidates = [
  path.join(__dirname, "..", "client", "dist"),
  path.join(process.cwd(), "client", "dist"),
  path.join(__dirname, "client", "dist"),
];

const clientDistPath = clientDistCandidates.find((candidate) =>
  fs.existsSync(path.join(candidate, "index.html")),
);

if (clientDistPath) {
  app.use(express.static(clientDistPath));
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
}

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
