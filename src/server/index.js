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

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
