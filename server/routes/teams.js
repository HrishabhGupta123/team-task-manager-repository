const express = require('express');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/members', auth, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId }
      ]
    }).populate('members.user', 'name email role avatar');

    const memberSet = new Map();
    projects.forEach(project => {
      project.members.forEach(member => {
        if (member.user) {
          memberSet.set(member.user._id.toString(), member.user);
        }
      });
    });

    res.json(Array.from(memberSet.values()));
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/stats', auth, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId }
      ]
    }).populate('members.user', 'name email');

    const memberStats = [];
    const memberSet = new Map();

    projects.forEach(project => {
      project.members.forEach(member => {
        if (member.user && !memberSet.has(member.user._id.toString())) {
          memberSet.set(member.user._id.toString(), member.user);
        }
      });
    });

    for (const [userId, user] of memberSet) {
      const taskCount = await Task.countDocuments({ assignee: userId });
      const completedCount = await Task.countDocuments({ assignee: userId, status: 'completed' });
      const overdueCount = await Task.countDocuments({
        assignee: userId,
        dueDate: { $lt: new Date() },
        status: { $ne: 'completed' }
      });

      memberStats.push({
        user,
        taskCount,
        completedCount,
        overdueCount
      });
    }

    res.json(memberStats);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
