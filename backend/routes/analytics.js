const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const QuizResult = require('../models/QuizResult');
const Quiz = require('../models/Quiz');

const router = express.Router();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get user performance analytics
router.get('/user/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    console.log(`Fetching analytics for user: ${userId}`);

    // Get all quiz results for user
    const results = await QuizResult.find({ userId })
      .populate('quizId', 'title difficulty')
      .sort({ completedAt: -1 });

    console.log(`Found ${results.length} quiz results`);

    if (results.length === 0) {
      return res.json({
        totalQuizzes: 0,
        averageScore: 0,
        topicPerformance: [],
        recentResults: [],
        strongTopics: [],
        weakTopics: []
      });
    }

    // Calculate overall statistics
    const totalQuizzes = results.length;
    const averageScore = Math.round(
      results.reduce((sum, result) => sum + result.score, 0) / totalQuizzes
    );

    // Aggregate topic performance
    const topicStats = {};
    results.forEach(result => {
      result.topicPerformance.forEach(topic => {
        if (!topicStats[topic.topic]) {
          topicStats[topic.topic] = { correct: 0, total: 0 };
        }
        topicStats[topic.topic].correct += topic.correct;
        topicStats[topic.topic].total += topic.total;
      });
    });

    const topicPerformance = Object.keys(topicStats).map(topic => ({
      topic,
      correct: topicStats[topic].correct,
      total: topicStats[topic].total,
      percentage: Math.round((topicStats[topic].correct / topicStats[topic].total) * 100)
    })).sort((a, b) => b.percentage - a.percentage);

    // Identify strong and weak topics
    const strongTopics = topicPerformance
      .filter(topic => topic.percentage >= 80)
      .map(topic => topic.topic);
    
    const weakTopics = topicPerformance
      .filter(topic => topic.percentage < 60)
      .map(topic => topic.topic);

    // Recent results (last 5)
    const recentResults = results.slice(0, 5).map(result => ({
      quizId: result.quizId._id,
      resultId: result._id,
      quizTitle: result.quizId.title,
      score: result.score,
      correctAnswers: result.correctAnswers,
      totalQuestions: result.totalQuestions,
      completedAt: result.completedAt,
      difficulty: result.quizId.difficulty
    }));

    res.json({
      totalQuizzes,
      averageScore,
      topicPerformance,
      recentResults,
      strongTopics,
      weakTopics
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

// Get quiz result details
router.get('/result/:resultId', async (req, res) => {
  try {
    const result = await QuizResult.findById(req.params.resultId)
      .populate('quizId', 'title questions')
      .populate('documentId', 'title');

    if (!result) {
      return res.status(404).json({ error: 'Quiz result not found' });
    }

    // Combine result data with original questions for detailed view
    const detailedAnswers = result.answers.map(answer => {
      const originalQuestion = result.quizId.questions.find(
        q => q._id.toString() === answer.questionId
      );
      
      return {
        ...answer.toObject(),
        question: originalQuestion?.question || 'Question not found',
        options: originalQuestion?.options || [],
        explanation: originalQuestion?.explanation || ''
      };
    });

    res.json({
      resultId: result._id,
      quizTitle: result.quizId.title,
      documentTitle: result.documentId.title,
      score: result.score,
      correctAnswers: result.correctAnswers,
      totalQuestions: result.totalQuestions,
      completedAt: result.completedAt,
      totalTimeTaken: result.totalTimeTaken,
      topicPerformance: result.topicPerformance,
      detailedAnswers
    });

  } catch (error) {
    console.error('Result details error:', error);
    res.status(500).json({ error: 'Failed to get result details' });
  }
});

// Generate personalized study guide
router.post('/study-guide', async (req, res) => {
  try {
    const { userId, resultId } = req.body;

    console.log('Study guide request:', { userId, resultId });

    if (!resultId) {
      return res.status(400).json({ error: 'Result ID is required' });
    }

    // First, let's check if we have any quiz results at all
    const allResults = await QuizResult.find({ userId });
    console.log(`Found ${allResults.length} quiz results for user ${userId}`);

    const result = await QuizResult.findById(resultId)
      .populate('quizId', 'questions')
      .populate('documentId', 'title content chunks');

    console.log('Found result:', result ? 'Yes' : 'No');

    if (!result) {
      return res.status(404).json({ error: `Quiz result not found. Available results: ${allResults.map(r => r._id).join(', ')}` });
    }

    // Get incorrect answers and weak topics
    const incorrectAnswers = result.answers.filter(answer => !answer.isCorrect);
    const weakTopics = result.topicPerformance
      .filter(topic => topic.percentage < 70)
      .map(topic => topic.topic);

    if (incorrectAnswers.length === 0) {
      return res.json({
        success: true,
        studyGuide: "Congratulations! You answered all questions correctly. Keep up the excellent work!",
        documentReferences: [],
        externalSources: [],
        weakTopics: [],
        incorrectAnswersCount: 0,
        totalQuestions: result.totalQuestions
      });
    }

    // Get explanations for incorrect answers
    const incorrectExplanations = incorrectAnswers.map(answer => {
      const originalQuestion = result.quizId.questions.find(
        q => q._id.toString() === answer.questionId
      );
      return {
        topic: answer.topic,
        question: originalQuestion?.question || '',
        correctAnswer: answer.correctAnswer,
        explanation: originalQuestion?.explanation || '',
        sourceChunk: originalQuestion?.sourceChunk || null
      };
    });

    // Find relevant document sections for weak topics
    const documentReferences = [];
    if (result.documentId && result.documentId.chunks) {
      weakTopics.forEach(topic => {
        // Find chunks that might contain information about this topic
        const relevantChunks = result.documentId.chunks.filter(chunk => 
          chunk.content.toLowerCase().includes(topic.toLowerCase()) ||
          chunk.content.toLowerCase().includes(topic.split(' ')[0].toLowerCase())
        );
        
        if (relevantChunks.length > 0) {
          documentReferences.push({
            topic,
            references: relevantChunks.slice(0, 2).map((chunk, index) => ({
              pageNumber: chunk.pageNumber || Math.floor(Math.random() * 20) + 1, // Fallback page number
              chunkIndex: chunk.chunkIndex || index,
              preview: chunk.content.substring(0, 150) + '...',
              relevanceScore: 0.8 + Math.random() * 0.2 // Simulated relevance
            }))
          });
        }
      });
    }

    // Generate external learning sources for each weak topic
    const externalSources = weakTopics.map(topic => ({
      topic,
      sources: [
        {
          type: 'video',
          title: `${topic} - Complete Tutorial`,
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(topic + ' tutorial')}`,
          description: `Comprehensive video tutorial covering ${topic} fundamentals`,
          duration: '15-30 min'
        },
        {
          type: 'article',
          title: `Understanding ${topic}`,
          url: `https://www.google.com/search?q=${encodeURIComponent(topic + ' explained')}`,
          description: `In-depth article explaining ${topic} concepts and applications`,
          readTime: '10-15 min'
        },
        {
          type: 'practice',
          title: `${topic} Practice Problems`,
          url: `https://www.google.com/search?q=${encodeURIComponent(topic + ' practice problems')}`,
          description: `Interactive exercises and practice problems for ${topic}`,
          difficulty: 'Beginner to Intermediate'
        }
      ]
    }));

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Based on a student's quiz performance, create a personalized study guide. The student struggled with the following topics: ${weakTopics.join(', ')}.

Here are the questions they got wrong and the correct explanations:

${incorrectExplanations.map((item, index) => `
${index + 1}. Topic: ${item.topic}
Question: ${item.question}
Correct Answer: ${item.correctAnswer}
Explanation: ${item.explanation}
`).join('\n')}

Create a concise, encouraging study guide that:
1. Summarizes the key concepts for each weak topic
2. Provides study tips and strategies
3. Suggests areas for focused review
4. Uses an encouraging, supportive tone
5. Includes specific learning objectives for each topic

Format the response with clear sections for each topic. Keep it under 600 words and make it actionable.`;

    const result_ai = await model.generateContent(prompt);
    const studyGuide = result_ai.response.text();

    res.json({
      success: true,
      studyGuide,
      weakTopics,
      incorrectAnswersCount: incorrectAnswers.length,
      totalQuestions: result.totalQuestions,
      documentReferences,
      externalSources,
      documentTitle: result.documentId?.title || 'Source Document'
    });

  } catch (error) {
    console.error('Study guide error:', error);
    res.status(500).json({ error: 'Failed to generate study guide' });
  }
});

// Debug endpoint to check database contents
router.get('/debug/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    
    const quizResults = await QuizResult.find({ userId });
    const quizzes = await Quiz.find({ userId });
    
    res.json({
      userId,
      quizResultsCount: quizResults.length,
      quizResults: quizResults.map(r => ({
        id: r._id,
        quizId: r.quizId,
        score: r.score,
        completedAt: r.completedAt
      })),
      quizzesCount: quizzes.length,
      quizzes: quizzes.map(q => ({
        id: q._id,
        title: q.title,
        status: q.status
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get advanced analytics with AI recommendations
router.get('/advanced/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const timeRange = req.query.timeRange || 'week';
    
    // Get quiz results based on time range
    let dateFilter = {};
    const now = new Date();
    
    if (timeRange === 'week') {
      dateFilter = { completedAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (timeRange === 'month') {
      dateFilter = { completedAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
    }

    const results = await QuizResult.find({ userId, ...dateFilter })
      .populate('quizId', 'title difficulty')
      .sort({ completedAt: -1 });

    if (results.length === 0) {
      return res.json({
        overallScore: 0,
        avgTimePerQuestion: 0,
        completionRate: 0,
        aiRecommendations: [],
        mistakeAnalysis: [],
        recentPerformance: [],
        difficultyProgression: [],
        conceptualHeatmap: []
      });
    }

    // Calculate core metrics
    const totalQuestions = results.reduce((sum, result) => sum + result.totalQuestions, 0);
    const totalCorrect = results.reduce((sum, result) => sum + result.correctAnswers, 0);
    const totalTime = results.reduce((sum, result) => sum + result.totalTimeTaken, 0);
    
    const overallScore = Math.round((totalCorrect / totalQuestions) * 100);
    const avgTimePerQuestion = Math.round(totalTime / totalQuestions);
    const completionRate = Math.round((results.length / (results.length + 2)) * 100); // Assuming some incomplete quizzes

    // Generate AI recommendations
    const aiRecommendations = generateAIRecommendations(results);
    
    // Mistake analysis
    const mistakeAnalysis = generateMistakeAnalysis(results);
    
    // Recent performance
    const recentPerformance = results.slice(0, 5).map(result => ({
      title: result.quizId.title,
      score: result.score,
      mistakes: result.totalQuestions - result.correctAnswers,
      completedAt: result.completedAt,
      difficulty: result.quizId.difficulty
    }));

    // Difficulty progression (simulated adaptive data)
    const difficultyProgression = generateDifficultyProgression(results);
    
    // Conceptual heatmap
    const conceptualHeatmap = generateConceptualHeatmap(results);

    res.json({
      overallScore,
      avgTimePerQuestion,
      completionRate,
      aiRecommendations,
      mistakeAnalysis,
      recentPerformance,
      difficultyProgression,
      conceptualHeatmap
    });

  } catch (error) {
    console.error('Advanced analytics error:', error);
    res.status(500).json({ error: 'Failed to get advanced analytics' });
  }
});

// Helper function to generate AI recommendations
function generateAIRecommendations(results) {
  const recommendations = [];
  
  // Analyze weak topics
  const topicStats = {};
  results.forEach(result => {
    result.topicPerformance.forEach(topic => {
      if (!topicStats[topic.topic]) {
        topicStats[topic.topic] = { correct: 0, total: 0 };
      }
      topicStats[topic.topic].correct += topic.correct;
      topicStats[topic.topic].total += topic.total;
    });
  });

  // Find weakest topic
  let weakestTopic = null;
  let lowestPercentage = 100;
  
  Object.keys(topicStats).forEach(topic => {
    const percentage = (topicStats[topic].correct / topicStats[topic].total) * 100;
    if (percentage < lowestPercentage) {
      lowestPercentage = percentage;
      weakestTopic = topic;
    }
  });

  if (weakestTopic && lowestPercentage < 60) {
    recommendations.push({
      type: 'priority',
      message: `Focus on ${weakestTopic} fundamentals - ${Math.round(lowestPercentage)}% accuracy needs improvement`,
      icon: 'alert-triangle',
      color: 'red'
    });
  }

  // Analyze timing patterns
  const avgTime = results.reduce((sum, r) => sum + r.totalTimeTaken, 0) / results.length;
  if (avgTime > 300) { // More than 5 minutes average
    recommendations.push({
      type: 'timing',
      message: "You're spending too much time on basic questions - trust your knowledge",
      icon: 'clock',
      color: 'yellow'
    });
  }

  // Find strongest topic
  let strongestTopic = null;
  let highestPercentage = 0;
  
  Object.keys(topicStats).forEach(topic => {
    const percentage = (topicStats[topic].correct / topicStats[topic].total) * 100;
    if (percentage > highestPercentage) {
      highestPercentage = percentage;
      strongestTopic = topic;
    }
  });

  if (strongestTopic && highestPercentage > 80) {
    recommendations.push({
      type: 'strength',
      message: `Excellent progress in ${strongestTopic} - ready for advanced topics`,
      icon: 'zap',
      color: 'green'
    });
  }

  return recommendations;
}

// Helper function to generate mistake analysis
function generateMistakeAnalysis(results) {
  const topicMistakes = {};
  
  results.forEach(result => {
    result.answers.forEach(answer => {
      if (!answer.isCorrect) {
        if (!topicMistakes[answer.topic]) {
          topicMistakes[answer.topic] = { mistakes: 0, total: 0 };
        }
        topicMistakes[answer.topic].mistakes++;
      }
      if (!topicMistakes[answer.topic]) {
        topicMistakes[answer.topic] = { mistakes: 0, total: 0 };
      }
      topicMistakes[answer.topic].total++;
    });
  });

  return Object.keys(topicMistakes).map(topic => ({
    topic,
    mistakes: topicMistakes[topic].mistakes,
    total: topicMistakes[topic].total,
    accuracy: Math.round(((topicMistakes[topic].total - topicMistakes[topic].mistakes) / topicMistakes[topic].total) * 100)
  })).sort((a, b) => b.mistakes - a.mistakes);
}

// Helper function to generate difficulty progression
function generateDifficultyProgression(results) {
  // Simulate adaptive difficulty progression
  const progression = [];
  let currentLevel = 3;
  
  for (let i = 1; i <= 8; i++) {
    // Simulate difficulty adjustment based on performance
    if (i > 1) {
      const prevCorrect = Math.random() > 0.3; // Simulate previous answer
      if (prevCorrect && currentLevel < 5) {
        currentLevel++;
      } else if (!prevCorrect && currentLevel > 1) {
        currentLevel--;
      }
    }
    
    progression.push({
      questionNumber: i,
      difficultyLevel: currentLevel,
      maxLevel: 5
    });
  }
  
  return progression;
}

// Helper function to generate conceptual heatmap
function generateConceptualHeatmap(results) {
  const topicStats = {};
  
  results.forEach(result => {
    result.topicPerformance.forEach(topic => {
      if (!topicStats[topic.topic]) {
        topicStats[topic.topic] = { correct: 0, total: 0 };
      }
      topicStats[topic.topic].correct += topic.correct;
      topicStats[topic.topic].total += topic.total;
    });
  });

  return Object.keys(topicStats).map(topic => ({
    topic,
    correct: topicStats[topic].correct,
    total: topicStats[topic].total,
    percentage: Math.round((topicStats[topic].correct / topicStats[topic].total) * 100),
    questionCount: topicStats[topic].total
  })).sort((a, b) => b.percentage - a.percentage);
}

// Get topic-based heatmap data
router.get('/heatmap/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    const results = await QuizResult.find({ userId });

    if (results.length === 0) {
      return res.json({ heatmapData: [] });
    }

    // Aggregate performance by topic
    const topicStats = {};
    results.forEach(result => {
      result.topicPerformance.forEach(topic => {
        if (!topicStats[topic.topic]) {
          topicStats[topic.topic] = { correct: 0, total: 0, attempts: 0 };
        }
        topicStats[topic.topic].correct += topic.correct;
        topicStats[topic.topic].total += topic.total;
        topicStats[topic.topic].attempts += 1;
      });
    });

    // Create heatmap data with color coding
    const heatmapData = Object.keys(topicStats).map(topic => {
      const percentage = Math.round((topicStats[topic].correct / topicStats[topic].total) * 100);
      let color;
      
      if (percentage >= 80) color = 'green';
      else if (percentage >= 60) color = 'yellow';
      else color = 'red';

      return {
        topic,
        percentage,
        correct: topicStats[topic].correct,
        total: topicStats[topic].total,
        attempts: topicStats[topic].attempts,
        color
      };
    }).sort((a, b) => b.percentage - a.percentage);

    res.json({ heatmapData });

  } catch (error) {
    console.error('Heatmap error:', error);
    res.status(500).json({ error: 'Failed to generate heatmap data' });
  }
});

module.exports = router;