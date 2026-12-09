/** Real-time notification hub (Socket.IO). */
const { Server } = require('socket.io');

let io = null;
const onlineUsers = new Map(); // userId -> socketId

function initIO(server) {
  io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE'] },
  });

  io.on('connection', (socket) => {
    socket.on('join', (userId) => {
      if (userId) {
        onlineUsers.set(String(userId), socket.id);
        socket.join(`user:${userId}`);
        console.log(`🔌 User ${userId} connected (${onlineUsers.size} online)`);
      }
    });

    socket.on('disconnect', () => {
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) onlineUsers.delete(userId);
      }
    });
  });

  return io;
}

/** Push an event to a specific user (if online). */
function notifyUser(userId, event, payload) {
  if (!io) return false;
  io.to(`user:${userId}`).emit(event, payload);
  return onlineUsers.has(String(userId));
}

module.exports = { initIO, notifyUser, onlineUsers };
