const express = require('express');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId }
      ]
    });

    const projectIds = projects.map(p => p._id);

    const totalTasks = await Task.countDocuments({ project: { $in: projectIds } });
    const myTasks = await Task.countDocuments({ assignee: req.userId });

    const statusCounts = await Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const priorityCounts = await Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const overdueTasks = await Task.find({
      project: { $in: projectIds },
      dueDate: { $lt: new Date() },
      status: { $ne: 'completed' }
    })
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .sort({ dueDate: 1 })
      .limit(10);

    const recentTasks = await Task.find({ project: { $in: projectIds } })
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .sort({ updatedAt: -1 })
      .limit(10);

    const upcomingDeadlines = await Task.find({
      project: { $in: projectIds },
      dueDate: { $gte: new Date() },
      status: { $ne: 'completed' }
    })
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .sort({ dueDate: 1 })
      .limit(5);

    res.json({
      stats: {
        totalProjects: projects.length,
        totalTasks,
        myTasks,
        overdue: overdueTasks.length,
        statusCounts: statusCounts.reduce((acc, s) => {
          acc[s._id] = s.count;
          return acc;
        }, {}),
        priorityCounts: priorityCounts.reduce((acc, p) => {
          acc[p._id] = p.count;
          return acc;
        }, {})
      },
      overdueTasks,
      recentTasks,
      upcomingDeadlines
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
