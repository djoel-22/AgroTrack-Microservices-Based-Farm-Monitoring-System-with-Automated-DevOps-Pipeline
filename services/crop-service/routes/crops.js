/**
 * Crop Routes – CRUD operations
 */

const express = require('express');
const Crop = require('../models/Crop');

const router = express.Router();

// ── GET /api/crops ──────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const crops = await Crop.find().sort({ createdAt: -1 });
    res.json({ crops, count: crops.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch crops' });
  }
});

// ── GET /api/crops/:id ──────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) return res.status(404).json({ error: 'Crop not found' });
    res.json({ crop });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch crop' });
  }
});

// ── POST /api/crops ─────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { crop_name, type, field_location, growth_stage, owner_id, notes } = req.body;

    if (!crop_name || !field_location) {
      return res.status(400).json({ error: 'crop_name and field_location are required' });
    }

    const crop = new Crop({ crop_name, type, field_location, growth_stage, owner_id, notes });
    await crop.save();

    res.status(201).json({ message: 'Crop added successfully', crop });
  } catch (err) {
    console.error('Create crop error:', err.message);
    res.status(500).json({ error: 'Failed to create crop' });
  }
});

// ── PUT /api/crops/:id ──────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const crop = await Crop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!crop) return res.status(404).json({ error: 'Crop not found' });
    res.json({ message: 'Crop updated', crop });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update crop' });
  }
});

// ── DELETE /api/crops/:id ───────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const crop = await Crop.findByIdAndDelete(req.params.id);
    if (!crop) return res.status(404).json({ error: 'Crop not found' });
    res.json({ message: 'Crop deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete crop' });
  }
});

module.exports = router;
