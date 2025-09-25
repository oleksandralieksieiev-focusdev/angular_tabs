const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:4200", // Allow Angular dev server
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

// In-memory state
const rooms = {
  'General': { users: new Map(), messages: [] },
  'TypeScript': { users: new Map(), messages: [] },
  'Angular': { users: new Map(), messages: [] },
};

const addMessage = (room, message) => {
  if (rooms[room]) {
    rooms[room].messages.push(message);
    // Keep only the last 50 messages to save memory
    if (rooms[room].messages.length > 50) {
      rooms[room].messages.shift();
    }
  }
};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  const username = `User-${Math.random().toString(36).substring(2, 7)}`;
  socket.data.username = username;

  // Send the list of rooms to the newly connected client
  socket.emit('room_list', Object.keys(rooms));

  socket.on('join_room', (roomName) => {
    // Leave previous room if any
    if (socket.data.currentRoom) {
      const prevRoom = socket.data.currentRoom;
      socket.leave(prevRoom);
      if (rooms[prevRoom]?.users) {
        rooms[prevRoom].users.delete(socket.id);
        io.to(prevRoom).emit('user_list', Array.from(rooms[prevRoom].users.values()));
      }
    }

    // Join new room
    socket.join(roomName);
    socket.data.currentRoom = roomName;

    if (rooms[roomName]) {
      rooms[roomName].users.set(socket.id, { id: socket.id, username });

      // Send current user list and message history to the joining user
      socket.emit('user_list', Array.from(rooms[roomName].users.values()));
      socket.emit('message_history', rooms[roomName].messages);

      // Notify others in the room
      io.to(roomName).emit('user_list', Array.from(rooms[roomName].users.values()));
    }
  });

  socket.on('send_message', (message) => {
    const room = socket.data.currentRoom;
    if (room && message) {
      const messageData = {
        text: message,
        sender: { id: socket.id, username: socket.data.username },
        timestamp: new Date()
      };
      addMessage(room, messageData);
      io.to(room).emit('receive_message', messageData);
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    const room = socket.data.currentRoom;
    if (room && rooms[room]?.users) {
      rooms[room].users.delete(socket.id);
      io.to(room).emit('user_list', Array.from(rooms[room].users.values()));
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
