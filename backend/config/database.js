const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Create indexes for better performance
    await createIndexes();
    
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

const createIndexes = async () => {
  try {
    // Create text index for document content search
    await mongoose.connection.db.collection('documents').createIndex({
      'chunks.content': 'text',
      title: 'text'
    });
    
    // Create index for quiz performance analytics
    await mongoose.connection.db.collection('quizresults').createIndex({
      userId: 1,
      documentId: 1,
      createdAt: -1
    });
    
    console.log('Database indexes created successfully');
  } catch (error) {
    console.log('Index creation warning:', error.message);
  }
};

module.exports = connectDB;