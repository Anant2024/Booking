import mongoose from 'mongoose';
import User from './models/User.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/trip-booking-app';

async function createAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if any admin users exist
    const existingAdmins = await User.find({ role: 'admin' });
    console.log(`Found ${existingAdmins.length} existing admin(s)`);

    if (existingAdmins.length > 0) {
      console.log('Existing admins:');
      existingAdmins.forEach(admin => {
        console.log(`- ${admin.name} (${admin.email})`);
      });
    }

    // Get the email from command line argument or use default
    const email = process.argv[2];
    
    if (!email) {
      console.log('\nUsage: node create-admin.js <email>');
      console.log('Example: node create-admin.js admin@example.com');
      
      // List all users so you can pick one
      const allUsers = await User.find({});
      console.log('\nExisting users:');
      allUsers.forEach(user => {
        console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
      });
      
      process.exit(1);
    }

    // Find the user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      console.log(`User with email ${email} not found.`);
      console.log('\nCreating a new admin user...');
      
      // Create a new admin user
      const adminUser = new User({
        name: 'Admin User',
        email: email.toLowerCase(),
        password: 'admin123',
        role: 'admin'
      });
      
      await adminUser.save();
      console.log(`✅ Created new admin user: ${adminUser.name} (${adminUser.email})`);
      console.log('Password: admin123');
    } else {
      // Update existing user to admin
      user.role = 'admin';
      await user.save();
      console.log(`✅ Updated user ${user.name} (${user.email}) to admin role`);
    }

    console.log('\n🎉 Admin user is ready! You can now access the admin dashboard.');
    console.log('Login with the admin email and password to see the Admin link in the navigation.');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

createAdmin();
