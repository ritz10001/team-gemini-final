require('dotenv').config();
const connectDB = require('./config/database');
const mongoose = require('mongoose');

const testConnection = async () => {
  try {
    console.log('Testing MongoDB Atlas connection...');
    
    await connectDB();
    
    console.log('✅ Database connection successful!');
    console.log('Database name:', mongoose.connection.db.databaseName);
    console.log('Connection state:', mongoose.connection.readyState);
    
    // Test creating a simple document
    const testCollection = mongoose.connection.db.collection('test');
    const result = await testCollection.insertOne({
      message: 'Hello from Quizlo.ai!',
      timestamp: new Date()
    });
    
    console.log('✅ Test document created with ID:', result.insertedId);
    
    // Clean up test document
    await testCollection.deleteOne({ _id: result.insertedId });
    console.log('✅ Test document cleaned up');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

testConnection();