const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Group = require('./models/Group');
const Expense = require('./models/Expense');

dotenv.config();

const seedData = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // Create users
  const user1 = new User({ name: 'Alice', email: 'alice@example.com', password: 'password' });
  const user2 = new User({ name: 'Bob', email: 'bob@example.com', password: 'password' });
  const user3 = new User({ name: 'Charlie', email: 'charlie@example.com', password: 'password' });
  await user1.save();
  await user2.save();
  await user3.save();

  // Create group
  const group = new Group({ name: 'Trip to Paris', invitationCode: 'paris123', members: [user1._id, user2._id, user3._id], createdBy: user1._id });
  await group.save();

  // Add expenses
  const expense1 = new Expense({
    title: 'Hotel',
    amount: 300,
    date: new Date(),
    payer: user1._id,
    group: group._id,
    splits: [
      { user: user1._id, amount: 100 },
      { user: user2._id, amount: 100 },
      { user: user3._id, amount: 100 },
    ]
  });
  await expense1.save();

  const expense2 = new Expense({
    title: 'Dinner',
    amount: 60,
    date: new Date(),
    payer: user2._id,
    group: group._id,
    splits: [
      { user: user1._id, amount: 20 },
      { user: user2._id, amount: 20 },
      { user: user3._id, amount: 20 },
    ]
  });
  await expense2.save();

  group.expenses.push(expense1._id, expense2._id);
  await group.save();

  console.log('Sample data seeded');
  process.exit();
};

seedData();