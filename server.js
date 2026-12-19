const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: false },
  maxHttpBufferSize: 10_000
});

const PORT = process.env.PORT || 3000;
app.use(express.static("public"));

let waitingQueue = [];
const partnerBySocket = new Map();
const reports = new Map();

function removeFromQueue(socketId) {
  waitingQueue = waitingQueue.filter((id) => id !== socketId);
}

function disconnectPair(socketId, notifyPartner = true) {
  const partnerId = partnerBySocket.get(socketId);
  partnerBySocket.delete(socketId);

  if (partnerId) {
    partnerBySocket.delete(partnerId);
    if (notifyPartner) {
      io.to(partnerId).emit("partner-left");
    }
  }
  return partnerId;
}

function findPartner(socket) {
  removeFromQueue(socket.id);

  // A client already in a chat must leave that chat before searching again.
  disconnectPair(socket.id);

  const partnerIndex = waitingQueue.findIndex(
    (id) => id !== socket.id && io.sockets.sockets.has(id)
  );

  if (partnerIndex === -1) {
    waitingQueue.push(socket.id);
    socket.emit("searching");
    return;
  }

  const partnerId = waitingQueue.splice(partnerIndex, 1)[0];
  const roomId = crypto.randomUUID();

  partnerBySocket.set(socket.id, partnerId);
  partnerBySocket.set(partnerId, socket.id);

  socket.join(roomId);
  io.sockets.sockets.get(partnerId)?.join(roomId);

  socket.data.roomId = roomId;
  const partnerSocket = io.sockets.sockets.get(partnerId);
  if (partnerSocket) partnerSocket.data.roomId = roomId;

  socket.emit("matched");
  io.to(partnerId).emit("matched");
}

io.on("connection", (socket) => {
  socket.data.lastMessageAt = 0;

  socket.on("find-stranger", () => {
    findPartner(socket);
  });

  socket.on("next-stranger", () => {
    removeFromQueue(socket.id);
    disconnectPair(socket.id);
    socket.emit("chat-reset");
    findPartner(socket);
  });

  socket.on("send-message", (rawMessage) => {
    const partnerId = partnerBySocket.get(socket.id);
    if (!partnerId || typeof rawMessage !== "string") return;

    const message = rawMessage.trim();
    if (!message || message.length > 1000) return;

    const now = Date.now();
    if (now - socket.data.lastMessageAt < 700) return;
    socket.data.lastMessageAt = now;

    io.to(partnerId).emit("new-message", {
      text: message,
      sender: "stranger",
      sentAt: now
    });
    socket.emit("message-sent", { text: message, sentAt: now });
  });

  socket.on("report-stranger", (reason) => {
    const partnerId = partnerBySocket.get(socket.id);
    if (!partnerId) return;

    const key = partnerId;
    reports.set(key, (reports.get(key) || 0) + 1);
    socket.emit("report-received");
    // Reports are counted in memory for this MVP. No personal chat content is stored.
    disconnectPair(socket.id);
    socket.emit("chat-reset");
  });

  socket.on("end-chat", () => {
    removeFromQueue(socket.id);
    disconnectPair(socket.id);
    socket.emit("chat-ended");
  });

  socket.on("disconnect", () => {
    removeFromQueue(socket.id);
    disconnectPair(socket.id);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Tangail Adda is running on port ${PORT}`);
});