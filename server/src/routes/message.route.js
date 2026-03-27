import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import {getUsersOfSidebar,getMessages} from "../controllers/message.controller.js";
const router = express.Router();

router.get("/users", protectRoute, getUsersOfSidebar);

router.get("/:id", protectRoute, getMessages);

router.post("/send/:id", protectRoute, sendMessage);

export default router;
