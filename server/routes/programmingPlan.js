const express = require('express');
const router = express.Router();
const WeekPlan = require('../models/WeekPlan');

// GET /api/programming-plan
router.get('/', async (req, res) => {
  try {
    const plans = await WeekPlan.find().sort({ week: 1 });
    res.json(plans); // plain array ✅
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/programming-plan
router.post('/', async (req, res) => {
  try {
    const { week, tasks } = req.body;
    if (!week) return res.status(400).json({ error: 'week is required' });
    const plan = await WeekPlan.create({ week, tasks: tasks || [] });
    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/programming-plan/:id  (update week name and/or tasks)
router.put('/:id', async (req, res) => {
  try {
    const plan = await WeekPlan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json(plan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/programming-plan/:planId/tasks/:taskId  (toggle a single task)
router.patch('/:planId/tasks/:taskId', async (req, res) => {
  try {
    const plan = await WeekPlan.findById(req.params.planId);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });

    const task = plan.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.completed = req.body.completed ?? !task.completed;
    await plan.save();
    res.json(plan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/programming-plan/:id
router.delete('/:id', async (req, res) => {
  try {
    const plan = await WeekPlan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json({ message: 'Plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;