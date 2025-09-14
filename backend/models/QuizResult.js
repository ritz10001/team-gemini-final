const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: {
    type: String,
    required: true
  },
  userAnswer: {
    type: String,
    required: true
  },
  correctAnswer: {
    type: String,
    required: true
  },
  isCorrect: {
    type: Boolean,
    required: true
  },
  topic: {
    type: String,
    required: true
  },
  timeTaken: {
    type: Number, // in seconds
    default: 0
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  }
});

const quizResultSchema = new mongoose.Schema({
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true,
    index: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
    index: true
  },
  userId: {
    type: String,
    required: true,
    index: true
  },
  answers: [answerSchema],
  totalQuestions: {
    type: Number,
    required: true
  },
  correctAnswers: {
    type: Number,
    required: true
  },
  score: {
    type: Number, // percentage
    required: true
  },
  topicPerformance: [{
    topic: String,
    correct: Number,
    total: Number,
    percentage: Number
  }],
  completedAt: {
    type: Date,
    default: Date.now
  },
  totalTimeTaken: {
    type: Number, // in seconds
    default: 0
  }
});

// Calculate performance metrics before saving
quizResultSchema.pre('save', function(next) {
  // Calculate topic performance
  const topicStats = {};
  
  this.answers.forEach(answer => {
    if (!topicStats[answer.topic]) {
      topicStats[answer.topic] = { correct: 0, total: 0 };
    }
    topicStats[answer.topic].total++;
    if (answer.isCorrect) {
      topicStats[answer.topic].correct++;
    }
  });
  
  this.topicPerformance = Object.keys(topicStats).map(topic => ({
    topic,
    correct: topicStats[topic].correct,
    total: topicStats[topic].total,
    percentage: Math.round((topicStats[topic].correct / topicStats[topic].total) * 100)
  }));
  
  next();
});

module.exports = mongoose.model('QuizResult', quizResultSchema);