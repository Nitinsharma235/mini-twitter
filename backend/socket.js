const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');

let io;

async function initSocket(server) {
  const PORT = process.env.PORT;

  io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"], credentials: true },
    path: "/socket.io"
  });

  const pubClient = createClient({ url: "redis://127.0.0.1:6379" });
  const subClient = pubClient.duplicate();

  await pubClient.connect();
  await subClient.connect();

  io.adapter(createAdapter(pubClient, subClient));

  io.on("connection", (socket) => {
    console.log(`[SOCKET][PORT ${PORT}] User connected: ${socket.id}`);

    socket.on("disconnect", () => {
      console.log(`[SOCKET][PORT ${PORT}] User disconnected: ${socket.id}`);
    });
  });

  return io;
}
function getIO() {
  if (!io) throw new Error("Socket.io not initialized!");
  return io;
}

module.exports = { initSocket, getIO };