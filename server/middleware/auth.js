const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'team-task-manager-secret-key-2024';

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

const projectAccess = (requiredRole = 'member') => {
  return async (req, res, next) => {
    try {
      const Project = require('../models/Project');
      const projectId = req.params.projectId || req.body.project;

      if (!projectId) {
        return res.status(400).json({ message: 'Project ID required' });
      }

      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }

      const isOwner = project.owner.toString() === req.userId.toString();
      const membership = project.members.find(
        m => m.user.toString() === req.userId.toString()
      );

      if (!isOwner && !membership) {
        return res.status(403).json({ message: 'Access denied to this project' });
      }

      if (requiredRole === 'admin' && !isOwner && membership?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required for this project' });
      }

      req.project = project;
      req.isProjectOwner = isOwner;
      req.projectRole = isOwner ? 'admin' : membership?.role;
      next();
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  };
};

const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
};

module.exports = { auth, adminOnly, projectAccess, generateToken, JWT_SECRET };
