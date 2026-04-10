/**
 * AgroTrack - Crop Service
 * Handles CRUD operations for farm crops
 * Port: 3002
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const cropRoutes = require('./routes/crops');

const app = express();
const PORT = process.env.PORT || 3002;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/crops', cropRoutes);

// ── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'crop-service',
    timestamp: new Date().toISOString(),
  });
});

// ── Database Connection ─────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/agrotrack-crops';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ Crop Service connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🌱 Crop Service running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
