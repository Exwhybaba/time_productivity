const mongoose = require('mongoose');

const scheduleEntrySchema = new mongoose.Schema({
  day: { type: String, required: true },
  time: { type: String, required: true },
  activity: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('ScheduleEntry', scheduleEntrySchema);