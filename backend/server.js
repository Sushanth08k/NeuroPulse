require('dotenv').config();

// Import required modules
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');
const path = require('path');

// Import route handlers
const superadminRoutes = require('./routes/superadmin');
const adminRoutes = require('./routes/admin');
const childRoutes = require('./routes/child');

// Initialize Express application
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

// ======================
// Middleware
// ======================
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'Uploads')));

// Make io accessible in routes/controllers
app.set('io', io);

// ======================
// Default Route
// ======================
app.get('/', (req, res) => {
  res.send('🚀 Backend Server Running Successfully');
});

// ======================
// MongoDB Connection
// ======================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });

// ======================
// Routes
// ======================
app.use('/superadmin', superadminRoutes);
app.use('/admin', adminRoutes);
app.use('/child', childRoutes);

// ======================
// Socket.IO Connection
// ======================
io.on('connection', (socket) => {
  console.log('✅ Socket connected:', socket.id);

  // Example event listener
  socket.on('message', (data) => {
    console.log('📩 Message received:', data);

    // Broadcast message to all clients
    io.emit('message', data);
  });

  // Disconnect event
  socket.on('disconnect', () => {
    console.log('❌ Socket disconnected:', socket.id);
  });
});

// ======================
// Global Error Handler
// ======================
app.use((err, req, res, next) => {
  console.error('🔥 Server Error:', err);

  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
  });
});

// ======================
// Start Server
// ======================
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});