const express = require('express');
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { auth, projectAccess } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId }
      ]
    })
      .populate('owner', 'name email')
      .populate('members.user', 'name email')
      .sort({ updatedAt: -1 });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, [
  body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Project name is required'),
  body('description').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, description, deadline, members } = req.body;

    const project = new Project({
      name,
      description,
      deadline,
      owner: req.userId,
      members: [{ user: req.userId, role: 'admin' }]
    });

    if (members && members.length > 0) {
      members.forEach(m => {
        if (m.user !== req.userId.toString()) {
          project.members.push({ user: m.user, role: m.role || 'member' });
        }
      });
    }

    await project.save();
    await project.populate('owner', 'name email');
    await project.populate('members.user', 'name email');

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:projectId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId)
      .populate('owner', 'name email')
      .populate('members.user', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const hasAccess = project.owner._id.toString() === req.userId.toString() ||
      project.members.some(m => m.user._id.toString() === req.userId.toString());

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const taskStats = await Task.aggregate([
      { $match: { project: project._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({ ...project.toObject(), taskStats });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:projectId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isAdmin = project.owner.toString() === req.userId.toString() ||
      project.members.some(m => m.user.toString() === req.userId.toString() && m.role === 'admin');

    if (!isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { name, description, status, deadline } = req.body;
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (status) project.status = status;
    if (deadline !== undefined) project.deadline = deadline;

    await project.save();
    await project.populate('owner', 'name email');
    await project.populate('members.user', 'name email');

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:projectId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Only project owner can delete' });
    }

    await Task.deleteMany({ project: project._id });
    await Project.findByIdAndDelete(project._id);

    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:projectId/members', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isAdmin = project.owner.toString() === req.userId.toString() ||
      project.members.some(m => m.user.toString() === req.userId.toString() && m.role === 'admin');

    if (!isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { userId, role } = req.body;
    const alreadyMember = project.members.some(m => m.user.toString() === userId);

    if (alreadyMember) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    project.members.push({ user: userId, role: role || 'member' });
    await project.save();
    await project.populate('members.user', 'name email');

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:projectId/members/:userId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isAdmin = project.owner.toString() === req.userId.toString() ||
      project.members.some(m => m.user.toString() === req.userId.toString() && m.role === 'admin');

    if (!isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    if (req.params.userId === project.owner.toString()) {
      return res.status(400).json({ message: 'Cannot remove project owner' });
    }

    project.members = project.members.filter(
      m => m.user.toString() !== req.params.userId
    );
    await project.save();
    await project.populate('members.user', 'name email');

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
