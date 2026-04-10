/**
 * AgroTrack - Sensor Service
 * Stores soil moisture and temperature readings
 * Supports manual entry and simulated random data
 * Port: 3003
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const sensorRoutes = require('./routes/sensors');

const app = express();
const PORT = process.env.PORT || 3003;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/sensors', sensorRoutes);

// ── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'sensor-service',
    timestamp: new Date().toISOString(),
  });
});

// ── Database Connection ─────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/agrotrack-sensors';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ Sensor Service connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`📡 Sensor Service running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
