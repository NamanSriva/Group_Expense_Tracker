const express = require('express');
const Expense = require('../models/Expense');
const Group = require('../models/Group');
const User = require('../models/User');
const auth = require('../middleware/middleware');

const router = express.Router();



// Add expense
router.post('/', auth, async (req, res) => {
  const { title, amount, date, groupId } = req.body;
  try {
    const group = await Group.findById(groupId);
    const isMember = group.members.some(
      member => member.toString() === req.user
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Not a member' });
    }
    const numMembers = group.members.length;
    const splitAmount = amount / numMembers;
    const splits = group.members.map(member => ({ user: member, amount: splitAmount }));
    const expense = new Expense({ title, amount, date, payer: group.createdBy, group: groupId, splits });
    await expense.save();
    group.expenses.push(expense._id);
    await group.save();
    res.json(expense);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get expenses for a group
router.get('/group/:groupId', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    const isMember = group.members.some(
  member => member._id.toString() === req.user
);

if (!isMember) {
  return res.status(403).json({ message: 'Not a member' });
}
    const expenses = await Expense.find({ group: req.params.groupId }).populate('payer', 'name').populate('splits.user', 'name');
    res.json(expenses);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Calculate balances for a group
router.get('/balances/:groupId', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('members', 'name');

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isMember = group.members.some(
      member => member._id.toString() === req.user
    );

    if (!isMember) {
      return res.status(403).json({ message: 'Not a member' });
    }

    const expenses = await Expense.find({ group: req.params.groupId });

    const summary = {};

    // 1️⃣ Initialize summary
    group.members.forEach(member => {
      summary[member._id.toString()] = {
        user: member,
        paid: 0,
        share: 0,
        balance: 0
      };
    });

    // 2️⃣ Calculate paid & share
    expenses.forEach(expense => {
      const payerId = expense.payer.toString();

      // Paid
      summary[payerId].paid += expense.amount;

      // Share
      expense.splits.forEach(split => {
        const userId = split.user.toString();
        summary[userId].share += split.amount;
      });
    });

    // 3️⃣ Balance = Paid - Share
    Object.values(summary).forEach(item => {
      item.balance = item.paid - item.share;
    });

    res.json(Object.values(summary));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});



// Get settlement suggestions
router.get('/settlements/:groupId', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId).populate('members', 'name');
      const isMember = group.members.some(
  member => member._id.toString() === req.user
);

if (!isMember) {
  return res.status(403).json({ message: 'Not a member' });
}
    const expenses = await Expense.find({ group: req.params.groupId });
    const balances = {};
    group.members.forEach(member => {
      balances[member._id.toString()] = 0;

    });
    expenses.forEach(expense => {
      balances[expense.payer.toString()] += expense.amount;
      expense.splits.forEach(split => {
        balances[split.user.toString()] -= split.amount;
      });
    });
    // Simplified settlement: sort by balance, suggest payments
    const sorted = Object.keys(balances).map(id => ({ id, balance: balances[id] })).sort((a, b) => a.balance - b.balance);
    const settlements = [];
    let i = 0, j = sorted.length - 1;
    while (i < j) {
      const debtor = sorted[i];
      const creditor = sorted[j];
      if (debtor.balance === 0) { i++; continue; }
      if (creditor.balance === 0) { j--; continue; }
      const amount = Math.min(-debtor.balance, creditor.balance);
      settlements.push({
        from: group.members.find(m => m._id.toString() === debtor.id).name,
        to: group.members.find(m => m._id.toString() === creditor.id).name,
        amount: amount.toFixed(2)
      });
      debtor.balance += amount;
      creditor.balance -= amount;
    }
    res.json(settlements);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
