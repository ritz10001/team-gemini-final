const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Document = require('../models/Document');
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');

const router = express.Router();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Generate quiz from document
router.post('/generate', async (req, res) => {
  try {
    const { documentId, userId, questionCount = 10, difficulty = 'medium' } = req.body;

    if (!documentId) {
      return res.status(400).json({ error: 'Document ID is required' });
    }

    // Get document
    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    if (document.status !== 'COMPLETED') {
      return res.status(400).json({ error: 'Document is still processing' });
    }

    // Create quiz record
    const quiz = new Quiz({
      documentId,
      userId: userId || 'anonymous',
      title: `Quiz: ${document.title}`,
      totalQuestions: questionCount,
      difficulty,
      status: 'GENERATING'
    });

    await quiz.save();

    // Generate quiz in background
    generateQuizQuestions(quiz._id, document, questionCount, difficulty);

    res.json({
      success: true,
      quizId: quiz._id,
      message: 'Quiz generation started',
      status: 'GENERATING'
    });

  } catch (error) {
    console.error('Quiz generation error:', error);
    res.status(500).json({ error: 'Failed to start quiz generation' });
  }
});

// Get quiz status
router.get('/:quizId/status', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    res.json({
      quizId: quiz._id,
      title: quiz.title,
      status: quiz.status,
      totalQuestions: quiz.totalQuestions,
      generatedQuestions: quiz.questions.length,
      generationError: quiz.generationError
    });

  } catch (error) {
    console.error('Quiz status error:', error);
    res.status(500).json({ error: 'Failed to get quiz status' });
  }
});

// Get quiz questions
router.get('/:quizId', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    if (quiz.status !== 'READY') {
      return res.status(400).json({ error: 'Quiz is not ready yet' });
    }

    res.json({
      quizId: quiz._id,
      title: quiz.title,
      questions: quiz.questions,
      totalQuestions: quiz.totalQuestions,
      difficulty: quiz.difficulty
    });

  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({ error: 'Failed to get quiz' });
  }
});

// Submit quiz answers
router.post('/:quizId/submit', async (req, res) => {
  try {
    const { answers, userId, timeTaken = 0 } = req.body;
    const quizId = req.params.quizId;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Calculate results
    const processedAnswers = [];
    let correctCount = 0;

    quiz.questions.forEach((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) correctCount++;

      processedAnswers.push({
        questionId: question._id.toString(),
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        topic: question.topic,
        difficulty: question.difficulty,
        timeTaken: Math.floor(timeTaken / quiz.questions.length) // Average time per question
      });
    });

    const score = Math.round((correctCount / quiz.questions.length) * 100);

    // Save results
    const quizResult = new QuizResult({
      quizId,
      documentId: quiz.documentId,
      userId: userId || 'anonymous',
      answers: processedAnswers,
      totalQuestions: quiz.questions.length,
      correctAnswers: correctCount,
      score,
      totalTimeTaken: timeTaken
    });

    await quizResult.save();
    console.log('Quiz result saved:', quizResult._id);

    res.json({
      success: true,
      resultId: quizResult._id,
      score,
      correctAnswers: correctCount,
      totalQuestions: quiz.questions.length,
      topicPerformance: quizResult.topicPerformance
    });

  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
});

// ELI5 explanation
router.post('/eli5', async (req, res) => {
  try {
    const { explanation } = req.body;

    if (!explanation) {
      return res.status(400).json({ error: 'Explanation text is required' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `You are a teacher simplifying a complex topic. Explain the following text in a way that a 5-year-old could understand. Use simple words, analogies, and examples that a child would relate to.

Original explanation: ${explanation}

Simplified explanation:`;

    const result = await model.generateContent(prompt);
    const simplifiedExplanation = result.response.text();

    res.json({
      success: true,
      originalExplanation: explanation,
      simplifiedExplanation
    });

  } catch (error) {
    console.error('ELI5 error:', error);
    res.status(500).json({ error: 'Failed to generate simplified explanation' });
  }
});

// Background quiz generation function
async function generateQuizQuestions(quizId, document, questionCount, difficulty) {
  try {
    console.log(`Generating ${questionCount} questions for quiz: ${quizId}`);

    // Select relevant chunks (for now, use all chunks)
    const chunks = document.chunks.slice(0, Math.min(10, document.chunks.length));
    const combinedText = chunks.map(chunk => chunk.content).join('\n\n');

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Using ONLY the following text as your source material, generate ${questionCount} multiple-choice questions at ${difficulty} difficulty level. 

For each question, provide:
1. A clear question
2. 4 options (A, B, C, D)
3. The correct answer (A, B, C, or D)
4. A detailed explanation
5. The main topic/concept
6. Source citation (mention which part of the text)

Source Text:
${combinedText}

Return the response as a valid JSON object with this exact structure:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Detailed explanation here",
      "topic": "Main topic",
      "sourceCitation": {
        "pages": [1],
        "chunkIds": ["chunk_reference"]
      }
    }
  ]
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Parse JSON response
    let quizData;
    try {
      // Clean the response text
      const cleanedResponse = responseText.replace(/```json\n?|\n?```/g, '').trim();
      quizData = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      throw new Error('Failed to parse AI response');
    }

    // Process and save questions
    const questions = quizData.questions.map((q, index) => ({
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      topic: q.topic || 'General',
      difficulty,
      questionIndex: index,
      sourceCitation: q.sourceCitation || { pages: [1], chunkIds: [] }
    }));

    // Update quiz with generated questions
    await Quiz.findByIdAndUpdate(quizId, {
      questions,
      status: 'READY'
    });

    console.log(`✅ Quiz generation completed for quiz: ${quizId}`);

  } catch (error) {
    console.error(`❌ Quiz generation failed for quiz: ${quizId}`, error);
    
    await Quiz.findByIdAndUpdate(quizId, {
      status: 'ERROR',
      generationError: error.message
    });
  }
}

module.exports = router;