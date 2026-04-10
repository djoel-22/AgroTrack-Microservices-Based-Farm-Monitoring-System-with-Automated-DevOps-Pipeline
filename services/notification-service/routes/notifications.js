/**
 * Notification Routes – Fetch alerts, create alerts, check sensor readings
 */

const express = require('express');
const Notification = require('../models/Notification');

const router = express.Router();

// Configurable thresholds
const MOISTURE_THRESHOLD = parseInt(process.env.MOISTURE_THRESHOLD || '30');
const HIGH_TEMP_THRESHOLD = parseFloat(process.env.HIGH_TEMP_THRESHOLD || '40');
const LOW_TEMP_THRESHOLD = parseFloat(process.env.LOW_TEMP_THRESHOLD || '5');

// ── GET /api/notifications ───────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { resolved, limit = 50 } = req.query;

    const query = {};
    if (resolved !== undefined) {
      query.resolved = resolved === 'true';
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    const unresolved = await Notification.countDocuments({ resolved: false });

    res.json({ notifications, count: notifications.length, unresolved });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// ── POST /api/notifications/check ───────────────────────────────────────────
// Evaluate a sensor reading and create notifications if thresholds breached
router.post('/check', async (req, res) => {
  try {
    const { soil_moisture, temperature, field_location, crop_name } = req.body;
    const created = [];

    // Check soil moisture
    if (soil_moisture !== undefined && soil_moisture < MOISTURE_THRESHOLD) {
      const notif = new Notification({
        type: 'LOW_MOISTURE',
        severity: soil_moisture < 15 ? 'critical' : 'warning',
        message: `Low soil moisture detected: ${soil_moisture}% (threshold: ${MOISTURE_THRESHOLD}%) at ${field_location || 'unknown field'}`,
        field_location: field_location || 'Unknown',
        crop_name: crop_name || 'Unknown',
        value: soil_moisture,
        threshold: MOISTURE_THRESHOLD,
      });
      await notif.save();
      created.push(notif);
    }

    // Check high temperature
    if (temperature !== undefined && temperature > HIGH_TEMP_THRESHOLD) {
      const notif = new Notification({
        type: 'HIGH_TEMPERATURE',
        severity: 'warning',
        message: `High temperature detected: ${temperature}°C (threshold: ${HIGH_TEMP_THRESHOLD}°C) at ${field_location || 'unknown field'}`,
        field_location: field_location || 'Unknown',
        crop_name: crop_name || 'Unknown',
        value: temperature,
        threshold: HIGH_TEMP_THRESHOLD,
      });
      await notif.save();
      created.push(notif);
    }

    // Check low temperature (frost risk)
    if (temperature !== undefined && temperature < LOW_TEMP_THRESHOLD) {
      const notif = new Notification({
        type: 'LOW_TEMPERATURE',
        severity: 'critical',
        message: `Frost risk! Temperature: ${temperature}°C (threshold: ${LOW_TEMP_THRESHOLD}°C) at ${field_location || 'unknown field'}`,
        field_location: field_location || 'Unknown',
        crop_name: crop_name || 'Unknown',
        value: temperature,
        threshold: LOW_TEMP_THRESHOLD,
      });
      await notif.save();
      created.push(notif);
    }

    res.status(201).json({
      message: created.length > 0 ? `${created.length} alert(s) triggered` : 'All readings within normal range',
      alerts_triggered: created.length,
      notifications: created,
    });
  } catch (err) {
    console.error('Check error:', err.message);
    res.status(500).json({ error: 'Failed to check sensor readings' });
  }
});

// ── POST /api/notifications ──────────────────────────────────────────────────
// Create a manual notification
router.post('/', async (req, res) => {
  try {
    const { type, severity, message, field_location, crop_name } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const notif = new Notification({ type, severity, message, field_location, crop_name });
    await notif.save();
    res.status(201).json({ message: 'Notification created', notification: notif });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create notification' });
  }
});

// ── PATCH /api/notifications/:id/resolve ────────────────────────────────────
router.patch('/:id/resolve', async (req, res) => {
  try {
    const notif = await Notification.findByIdAndUpdate(
      req.params.id,
      { resolved: true },
      { new: true }
    );
    if (!notif) return res.status(404).json({ error: 'Notification not found' });
    res.json({ message: 'Notification resolved', notification: notif });
  } catch (err) {
    res.status(500).json({ error: 'Failed to resolve notification' });
  }
});

// ── DELETE /api/notifications/:id ───────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const notif = await Notification.findByIdAndDelete(req.params.id);
    if (!notif) return res.status(404).json({ error: 'Notification not found' });
    res.json({ message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete notification' });
  }
});

module.exports = router;
