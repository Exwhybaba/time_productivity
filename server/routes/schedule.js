const express = require('express');
const router = express.Router();
const ScheduleEntry = require('../models/ScheduleEntry');

// GET /api/schedule  (optionally filter by day: /api/schedule?day=Monday)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.day ? { day: req.query.day } : {}; // Filter by day if query parameter is present
    const entries = await ScheduleEntry.find(filter).sort({ day: 1, time: 1 });
    res.json(entries); // plain array ✅
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/schedule
router.post('/', async (req, res) => {
  try {
    const { day, time, activity } = req.body;
    if (!day || !time || !activity) {
      return res.status(400).json({ error: 'day, time, and activity are required' });
    }
    const entry = await ScheduleEntry.create({ day, time, activity });
    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/schedule/:id
router.put('/:id', async (req, res) => {
  try {
    const entry = await ScheduleEntry.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/schedule/:id
router.delete('/:id', async (req, res) => {
  try {
    const entry = await ScheduleEntry.findByIdAndDelete(req.params.id);
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;