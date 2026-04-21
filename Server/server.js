const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();
const app = express();

// Routes
const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const chatRoutes = require('./routes/chatRoutes');

// Middleware
app.use(express.json());
app.use(cors());

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/chat', chatRoutes);

// DB Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected..."))
.catch(err => console.log(err));

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Socket.io Setup
const io = new Server(server, {
  cors: {
    origin: '*', // Allow standard frontend proxy/origin access
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Map to track user connections: userId -> socketId
const userSocketMap = new Map();

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('register_user', (userId) => {
    userSocketMap.set(userId, socket.id);
    console.log(`User ${userId} registered with socket ${socket.id}`);
  });

  socket.on('send_message', async (data) => {
    // data: { senderId, receiverId, propertyId, text }
    const { senderId, receiverId, propertyId, text } = data;
    
    try {
      // 1. Save to MongoDB
      const Message = require('./models/Message');
      const newMessage = new Message({ senderId, receiverId, propertyId, text });
      await newMessage.save();

      // 2. Emit to the receiver if they are online
      const receiverSocketId = userSocketMap.get(receiverId.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('receive_message', newMessage);
      }
    } catch (error) {
      console.error("Socket error saving message:", error);
    }
  });

  socket.on('disconnect', () => {
    // Remove disconnected socket from map
    for (let [userId, socketId] of userSocketMap.entries()) {
      if (socketId === socket.id) {
        userSocketMap.delete(userId);
        break;
      }
    }
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));