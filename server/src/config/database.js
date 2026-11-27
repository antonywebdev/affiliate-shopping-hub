const mongoose = require('mongoose');
module.exports = async function connectDatabase() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is required');
  await mongoose.connect(uri);
  console.log('MongoDB connected');
};
