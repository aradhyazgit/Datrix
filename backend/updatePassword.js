const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function updateUserPassword() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Hash the new password
    const hashedPassword = await bcrypt.hash('user12345', 10);
    
    // Update the user
    const User = require('./models/User');
    const result = await User.updateOne(
      { email: 'user123@gmail.com' },
      { $set: { password: hashedPassword } }
    );

    console.log('Update result:', result);
    
    if (result.matchedCount === 0) {
      console.log('No user found with that email');
    } else {
      console.log('Password updated successfully');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

updateUserPassword();
