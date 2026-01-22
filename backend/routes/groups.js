const express = require('express');
const Group = require('../models/Group');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Middleware to verify token
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Create group
router.post('/', auth, async (req, res) => {
  const { name } = req.body;
  const invitationCode = Math.random().toString(36).substring(2, 15);
  try {
    const group = new Group({ name, invitationCode, members: [req.user], createdBy: req.user });
    await group.save();
    res.json(group);
    console.log(group)
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Join group
router.post('/join', auth, async (req, res) => {
  const { invitationCode } = req.body;
  try {
    const group = await Group.findOne({ invitationCode });
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.members.includes(req.user)) return res.status(400).json({ message: 'Already a member' });
    group.members.push(req.user);
    await group.save();
    res.json(group);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get user's groups
router.get('/', auth, async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user }).populate('members', 'name email').populate('createdBy', 'name');
    res.json(groups);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get group details
router.get('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate('members', 'name email').populate('expenses').populate('createdBy', 'name');
    console.log('Populated group:', group);
    console.log('Members type:', typeof group.members[0], group.members[0]);
    const isMember = group.members.some(
  member => member._id.toString() === req.user
);

if (!isMember) {
  return res.status(403).json({ message: 'Not a member' });
}
    res.json(group);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;