/**
 * Sensor Routes – Store and retrieve soil/temperature readings
 */

const express = require('express');
const SensorReading = require('../models/SensorReading');

const router = express.Router();

// Moisture threshold that triggers alerts (configurable via env)
const MOISTURE_THRESHOLD = parseInt(process.env.MOISTURE_THRESHOLD || '30');

// ── GET /api/sensors ─────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    // Limit to latest 100 readings, most recent first
    const readings = await SensorReading.find().sort({ createdAt: -1 }).limit(100);
    res.json({ readings, count: readings.length, threshold: MOISTURE_THRESHOLD });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sensor readings' });
  }
});

// ── GET /api/sensors/latest ──────────────────────────────────────────────────
router.get('/latest', async (req, res) => {
  try {
    // Latest reading per unique field_location
    const readings = await SensorReading.find().sort({ createdAt: -1 }).limit(10);
    res.json({ readings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch latest readings' });
  }
});

// ── POST /api/sensors ────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { crop_id, crop_name, field_location, soil_moisture, temperature, humidity } = req.body;

    if (soil_moisture === undefined || temperature === undefined) {
      return res.status(400).json({ error: 'soil_moisture and temperature are required' });
    }

    const reading = new SensorReading({
      crop_id,
      crop_name,
      field_location,
      soil_moisture,
      temperature,
      humidity,
      is_simulated: false,
    });

    await reading.save();

    // Warn if moisture is below threshold
    const alert = soil_moisture < MOISTURE_THRESHOLD
      ? { triggered: true, message: `⚠️ Low soil moisture (${soil_moisture}%) at ${field_location || 'unknown field'}` }
      : { triggered: false };

    res.status(201).json({ message: 'Reading saved', reading, alert });
  } catch (err) {
    console.error('Sensor post error:', err.message);
    res.status(500).json({ error: 'Failed to save reading' });
  }
});

// ── POST /api/sensors/generate ───────────────────────────────────────────────
// Generate random simulated sensor readings for demo purposes
router.post('/generate', async (req, res) => {
  try {
    const { count = 5 } = req.body;
    const locations = ['Field A', 'Field B', 'Field C', 'Greenhouse 1', 'Greenhouse 2'];
    const cropNames = ['Wheat', 'Tomato', 'Corn', 'Rice', 'Beans'];

    const readings = [];

    for (let i = 0; i < Math.min(count, 20); i++) {
      const soil_moisture = Math.floor(Math.random() * 80) + 10; // 10–90%
      const temperature = parseFloat((Math.random() * 35 + 15).toFixed(1)); // 15–50°C
      const humidity = parseFloat((Math.random() * 50 + 30).toFixed(1)); // 30–80%
      const field_location = locations[Math.floor(Math.random() * locations.length)];
      const crop_name = cropNames[Math.floor(Math.random() * cropNames.length)];

      const reading = new SensorReading({
        crop_name,
        field_location,
        soil_moisture,
        temperature,
        humidity,
        is_simulated: true,
      });

      await reading.save();
      readings.push(reading);
    }

    res.status(201).json({
      message: `Generated ${readings.length} simulated readings`,
      readings,
    });
  } catch (err) {
    console.error('Generate error:', err.message);
    res.status(500).json({ error: 'Failed to generate readings' });
  }
});

// ── DELETE /api/sensors/:id ──────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const reading = await SensorReading.findByIdAndDelete(req.params.id);
    if (!reading) return res.status(404).json({ error: 'Reading not found' });
    res.json({ message: 'Reading deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete reading' });
  }
});

module.exports = router;
