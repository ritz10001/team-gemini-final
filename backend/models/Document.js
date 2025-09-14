const mongoose = require('mongoose');

const chunkSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true
  },
  embedding: [{
    type: Number
  }],
  pageNumber: {
    type: Number,
    default: 1
  },
  topic: {
    type: String,
    default: ''
  },
  chunkIndex: {
    type: Number,
    required: true
  }
});

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  originalFilename: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['pdf', 'youtube'],
    required: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['PROCESSING', 'COMPLETED', 'ERROR'],
    default: 'PROCESSING'
  },
  chunks: [chunkSchema],
  totalPages: {
    type: Number,
    default: 1
  },
  processingError: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
documentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Document', documentSchema);