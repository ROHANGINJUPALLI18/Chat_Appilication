import { Server } from "socket.io";
import http from "http";
import express from "express";


const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "https://chat-appilication-sooty.vercel.app",
    credentials: true,
  }
});

export function getReceiverSocketId(userId){
    return usersSocketMap[userId];
}

// used to store online users {userId: socketId}
const usersSocketMap = {};


io.on("connection", (socket) => {

    const userId = socket.handshake.query.userId;
    if(userId){
        usersSocketMap[userId] = socket.id;
    }

    // io.emit() will send events to all connected clients
    io.emit("onlineUsers", Object.keys(usersSocketMap));

    console.log("a user connected",socket.id);

    socket.on("disconnect", () => {
        console.log("user disconnected",socket.id);
        // remove user from online users map
        delete usersSocketMap[userId];
        io.emit("onlineUsers", Object.keys(usersSocketMap));
    });
})

export {io, server, app};