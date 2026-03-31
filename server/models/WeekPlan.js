const mongoose = require('mongoose');

const weekPlanSchema = new mongoose.Schema({
  week: { type: String, required: true },
  tasks: [{
    description: { type: String, required: true },
    completed: { type: Boolean, default: false }
  }]
}, { timestamps: true });

module.exports = mongoose.model('WeekPlan', weekPlanSchema);