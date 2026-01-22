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
router.get("/balances/:groupId", auth, async (req, res) => {
  try {
    const { groupId } = req.params;

    // 1️⃣ Fetch group
    const group = await Group.findById(groupId).populate("members", "name");
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    // 2️⃣ Check membership
    const isMember = group.members.some(
      member => member._id.toString() === req.user
    );
    if (!isMember) {
      return res.status(403).json({ message: "Not a member" });
    }

    // 3️⃣ Fetch expenses
    const expenses = await Expense.find({ group: groupId });

    // 4️⃣ Initialize summary
    const summary = {};
    group.members.forEach(member => {
      summary[member._id.toString()] = {
        user: member,
        paid: 0,
        share: 0,
        balance: 0
      };
    });

    // 5️⃣ Calculate paid & share (SAFE)
    expenses.forEach(expense => {
      const payerId = expense.payer.toString();

      if (summary[payerId]) {
        summary[payerId].paid += expense.amount;
      }

      expense.splits.forEach(split => {
        const userId = split.user.toString();
        if (summary[userId]) {
          summary[userId].share += split.amount;
        }
      });
    });

    // 6️⃣ Round & calculate balance (2 decimals)
    Object.values(summary).forEach(item => {
      item.paid = Number(item.paid.toFixed(2));
      item.share = Number(item.share.toFixed(2));
      item.balance = Number((item.paid - item.share).toFixed(2));
    });

    // 7️⃣ Response
    res.status(200).json(Object.values(summary));

  } catch (err) {
    console.error("Error fetching balances:", err.message);
    res.status(400).json({ message: err.message });
  }
});




// Get settlement suggestions
router.get("/settlements/:groupId", auth, async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await Group.findById(groupId).populate("members", "name");
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const isMember = group.members.some(
      member => member._id.toString() === req.user
    );
    if (!isMember) {
      return res.status(403).json({ message: "Not a member" });
    }

    const expenses = await Expense.find({ group: groupId });

    // 1️⃣ Initialize balances
    const balances = {};
    group.members.forEach(member => {
      balances[member._id.toString()] = 0;
    });

    // 2️⃣ Calculate balances (SAFE)
    expenses.forEach(expense => {
      const payerId = expense.payer.toString();

      if (balances[payerId] !== undefined) {
        balances[payerId] += expense.amount;
      }

      expense.splits.forEach(split => {
        const userId = split.user.toString();
        if (balances[userId] !== undefined) {
          balances[userId] -= split.amount;
        }
      });
    });

    // 3️⃣ Round balances to 2 decimals
    Object.keys(balances).forEach(id => {
      balances[id] = Number(balances[id].toFixed(2));
    });

    // 4️⃣ Sort balances
    const sorted = Object.keys(balances)
      .map(id => ({ id, balance: balances[id] }))
      .sort((a, b) => a.balance - b.balance);

    // 5️⃣ Settlement calculation
    const settlements = [];
    let i = 0;
    let j = sorted.length - 1;

    while (i < j) {
      const debtor = sorted[i];
      const creditor = sorted[j];

      if (debtor.balance >= 0) { i++; continue; }
      if (creditor.balance <= 0) { j--; continue; }

      const amount = Math.min(
        Math.abs(debtor.balance),
        creditor.balance
      );

      const fromUser = group.members.find(
        m => m._id.toString() === debtor.id
      );
      const toUser = group.members.find(
        m => m._id.toString() === creditor.id
      );

      if (!fromUser || !toUser) break;

      const roundedAmount = Number(amount.toFixed(2));

      settlements.push({
        from: fromUser.name,
        to: toUser.name,
        amount: roundedAmount
      });

      debtor.balance = Number((debtor.balance + roundedAmount).toFixed(2));
      creditor.balance = Number((creditor.balance - roundedAmount).toFixed(2));
    }

    res.status(200).json(settlements);

  } catch (err) {
    console.error("Error fetching settlements:", err.message);
    res.status(400).json({ message: err.message });
  }
});


module.exports = router;
