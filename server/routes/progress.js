const express = require('express');
const router = express.Router();
const DailyProgress = require('../models/DailyProgress');
const ScheduleEntry = require('../models/ScheduleEntry');

// GET /api/progress/:date  — get progress for a specific date
router.get('/:date', async (req, res) => {
  try {
    const progress = await DailyProgress.findOne({ date: req.params.date });
    res.json(progress || { date: req.params.date, completedEntries: [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/progress  — get all progress logs (for history/streaks)
router.get('/', async (req, res) => {
  try {
    const logs = await DailyProgress.find().sort({ date: -1 }).limit(30);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/progress/:date/toggle/:entryId  — mark/unmark an entry
router.patch('/:date/toggle/:entryId', async (req, res) => {
  try {
    let progress = await DailyProgress.findOne({ date: req.params.date });

    if (!progress) {
      progress = new DailyProgress({ date: req.params.date, completedEntries: [] });
    }

    const entryId = req.params.entryId;
    const index = progress.completedEntries.findIndex(id => id.toString() === entryId);

    if (index === -1) {
      progress.completedEntries.push(entryId); // mark complete
    } else {
      progress.completedEntries.splice(index, 1); // unmark
    }

    await progress.save();
    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;