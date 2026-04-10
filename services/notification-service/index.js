/**
 * AgroTrack - Notification Service
 * Monitors sensor data and generates alerts when thresholds are exceeded
 * Port: 3004
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const notificationRoutes = require('./routes/notifications');

const app = express();
const PORT = process.env.PORT || 3004;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/notifications', notificationRoutes);

// ── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'notification-service',
    timestamp: new Date().toISOString(),
  });
});

// ── Database Connection ─────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/agrotrack-notifications';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ Notification Service connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🔔 Notification Service running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
