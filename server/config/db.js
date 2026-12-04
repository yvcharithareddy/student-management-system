const mongoose = require('mongoose');

module.exports = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_management';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ Could not connect to MongoDB at', uri);
    console.error('   Make sure MongoDB is running, or put a MongoDB Atlas URI in server/.env');
    console.error('  ', err.message);
    process.exit(1);
  }
};
