const express = require('express');
const router = express.Router();
const path = require('path');
const xlsx = require('xlsx');
const ScheduleEntry = require('../models/ScheduleEntry');
const WeekPlan = require('../models/WeekPlan');

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const STOP_WORDS = ['Legend:', 'Morning Routine', 'Work/CDS', 'Programming Time', 'Teaching Sessions', 'Free Time'];

// POST /api/seed
router.post('/', async (req, res) => {
  try {
    const filePath = path.join(__dirname, '../data/timetable.xlsx');
    const workbook = xlsx.readFile(filePath);

    // ── 1. Seed Weekly Timetable → ScheduleEntry ──────────────────────
    // Each row × each day = one ScheduleEntry document
    // { day: "Monday", time: "5:30 AM", activity: "Wake up" }
    const timetableSheet = workbook.Sheets['Weekly Timetable'];
    const timetableRows = xlsx.utils.sheet_to_json(timetableSheet, { header: 1 });

    const scheduleEntries = [];

    for (let i = 2; i < timetableRows.length; i++) {
      const row = timetableRows[i];
      if (!row[0] || STOP_WORDS.includes(row[0])) break;

      const time = row[0];

      DAYS.forEach((day, index) => {
        const activity = row[index + 1];
        if (activity) {
          scheduleEntries.push({ day, time, activity });
        }
      });
    }

    await ScheduleEntry.deleteMany({});
    await ScheduleEntry.insertMany(scheduleEntries);

    // ── 2. Seed Programming Plan → WeekPlan ───────────────────────────
    // Each week row becomes one WeekPlan document
    // tasks[] = one task per day that isn't "REST (CDS)"
    // { week: "Week 1", tasks: [{ description: "Tuesday: MongoDB Basics" }, ...] }
    const planSheet = workbook.Sheets['Programming Plan'];
    const planRows = xlsx.utils.sheet_to_json(planSheet, { header: 1 });

    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const weekPlans = [];

    for (let i = 2; i < planRows.length; i++) {
      const row = planRows[i];
      if (!row[0] || row[0] === 'Notes:') break;

      const tasks = weekdays
        .map((day, index) => row[index + 1])   // get each day's value
        .filter(desc => desc && desc !== 'REST (CDS)')  // skip rest days
        .map(desc => ({ description: desc, completed: false }));

      weekPlans.push({ week: row[0], tasks });
    }

    await WeekPlan.deleteMany({});
    await WeekPlan.insertMany(weekPlans);

    res.status(200).json({
      message: 'Database seeded successfully ✓',
      seeded: {
        scheduleEntries: scheduleEntries.length,
        weekPlans: weekPlans.length,
      },
    });

  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;