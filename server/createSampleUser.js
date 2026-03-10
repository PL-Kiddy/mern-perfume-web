const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

const Member = require('./models/Member');

async function createSampleUser() {
  try {
    const email = 'user@example.com';
    const existing = await Member.findOne({ email });
    if (existing) {
      console.log('Sample user already exists:', email);
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('user123', 10);
    const user = new Member({
      email,
      password: hashedPassword,
      name: 'Nguyen Van A',
      YOB: 1995,
      gender: true,
      isAdmin: false
    });
    await user.save();
    console.log('Sample user created successfully');
    console.log('  Email:', email);
    console.log('  Password: user123');
    process.exit(0);
  } catch (error) {
    console.error('Error creating sample user:', error);
    process.exit(1);
  }
}

createSampleUser();
