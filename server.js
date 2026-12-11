require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const fs = require('fs');
const path = require('path');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();
const server = http.createServer(app);

// Origin validation helper for CORS and Socket.io
const isOriginAllowed = (origin) => {
  if (!origin) return true; // Allow non-browser requests (mobile, curl, postman)
  if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) return true;
  if (origin === 'https://ehahiro-frontend.vercel.app' || origin.endsWith('.vercel.app')) return true;
  
  const envFrontend = process.env.FRONTEND_URL;
  if (envFrontend) {
    const list = envFrontend.split(',').map(s => s.trim());
    if (list.includes(origin)) return true;
  }
  return true; // default permissive for local/preview deployments
};

const io = socketIo(server, {
  cors: {
    origin: (origin, callback) => {
      callback(null, isOriginAllowed(origin));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    callback(null, isOriginAllowed(origin));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/prices', require('./routes/prices'));
app.use('/api/markets', require('./routes/markets'));
app.use('/api/crops', require('./routes/crops'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/users', require('./routes/users'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/subscriptions', require('./routes/subscriptions'));

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });

  // Join user-specific room for personalized updates
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined room`);
  });
});

// Make io available to routes
app.set('io', io);

// Health check
app.get('/health', (req, res) => res.json({ 
  status: 'OK', 
  service: 'agri-price-backend', 
  timestamp: new Date().toISOString() 
}));

const PORT = process.env.PORT || 5000;

const start = (port = PORT) => {
  return server.listen(port, () => {
    const baseUrl = process.env.NODE_ENV === 'production' ? `https://ehahiro-backend-3.onrender.com` : `http://localhost:${port}`;
    console.log(`🚀 Agri-Price Backend running on ${baseUrl}`);
    console.log(`📱 Health: ${baseUrl}/health`);
    console.log(`🔌 WebSocket: wss://${baseUrl.replace('https://', '').replace('http://', '')}`);
  });
};

if (require.main === module) {
  start();
}

module.exports = { app, server, io, start };