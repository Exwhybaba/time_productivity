const mongoose = require('mongoose');

const dailyProgressSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true }, // "2026-03-28"
  completedEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ScheduleEntry' }]
}, { timestamps: true });

module.exports = mongoose.model('DailyProgress', dailyProgressSchema);