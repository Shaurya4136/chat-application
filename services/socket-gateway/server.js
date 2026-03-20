const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const Redis = require("ioredis");

const app = express();
app.use(express.json());

const server = http.createServer(app);

/* ================= REDIS ================= */

const redis = new Redis({
  host: "redis",
  port: 6379
});

/* ================= SOCKET ================= */

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true
  }
});

/* ================= USER SOCKET MAP ================= */

const onlineUsers = new Map();

/* =====================================================
   SOCKET CONNECTION
===================================================== */

io.on("connection", (socket) => {

  console.log("✅ Connected:", socket.id);

  /* ================= REGISTER USER ================= */

  socket.on("registerUser", async (userId) => {

    socket.userId = userId;

    onlineUsers.set(userId, socket.id);

    await redis.set(`online:${userId}`, "1");

    io.emit("userOnline", userId);

    console.log("🟢 User Online:", userId);

  });


  /* ================= JOIN CHAT ================= */

  socket.on("joinChat", (chatId) => {

    socket.join(chatId);

    console.log("📥 Joined chat:", chatId);

  });


  /* ================= TYPING INDICATOR ================= */

  socket.on("typing", ({ senderId, receiverId }) => {

    const receiverSocket = onlineUsers.get(receiverId);

    if (receiverSocket) {

      io.to(receiverSocket).emit("typing", {
        senderId
      });

    }

  });


  /* ================= STOP TYPING ================= */

  socket.on("stopTyping", ({ receiverId }) => {

    const receiverSocket = onlineUsers.get(receiverId);

    if (receiverSocket) {

      io.to(receiverSocket).emit("stopTyping");

    }

  });


  /* ================= MESSAGE SEEN ================= */

  socket.on("seenMessage", (data) => {

    io.to(data.chatId).emit("messageSeen", data);

  });


  /* ================= MESSAGE READ ================= */

  socket.on("messageRead", ({ chatId, messageId }) => {

    io.to(chatId).emit("messageRead", {
      messageId
    });

  });


  /* ================= DISCONNECT ================= */

  socket.on("disconnect", async () => {

    if (socket.userId) {

      onlineUsers.delete(socket.userId);

      await redis.del(`online:${socket.userId}`);

      io.emit("userOffline", socket.userId);

      console.log("🔴 User Offline:", socket.userId);

    }

    console.log("❌ Disconnected:", socket.id);

  });

});


/* =====================================================
   MICROSERVICE → SOCKET EMIT MESSAGE
===================================================== */

app.post("/emit-message", (req, res) => {

  const { chatId, message, senderId } = req.body;

  console.log("📡 Backend emit message:", chatId);

  io.to(chatId).emit("getMessage", message);

  io.to(chatId).emit("messageDelivered", {
    chatId,
    userId: senderId
  });

  res.json({ success: true });

});


/* =====================================================
   DELETE MESSAGE BROADCAST
===================================================== */

app.post("/delete-message", (req, res) => {

  const { chatId, messageId } = req.body;

  console.log("🗑 delete broadcast:", messageId);

  io.to(chatId).emit("messageDeleted", {
    messageId
  });

  res.json({ success: true });

});


/* =====================================================
   USER ONLINE CHECK API
===================================================== */

app.get("/online/:userId", async (req, res) => {

  const { userId } = req.params;

  const isOnline = await redis.get(`online:${userId}`);

  res.json({
    online: !!isOnline
  });

});


/* ================= SERVER ================= */

server.listen(7000, "0.0.0.0", () => {

  console.log("🚀 Socket Gateway running on 7000");

});