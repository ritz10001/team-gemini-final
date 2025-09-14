'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle, XCircle, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import QuestionReview from '@/components/QuestionReview';

export default function TakeQuizPage() {
  const searchParams = useSearchParams();
  const quizId = searchParams.get('quizId');
  
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [detailedResults, setDetailedResults] = useState<any>(null);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [error, setError] = useState('');

  useEffect(() => {
    if (quizId) {
      fetchQuiz();
    }
  }, [quizId]);

  const fetchQuiz = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/quiz/${quizId}`);
      const data = await response.json();
      
      if (response.ok) {
        setQuiz(data);
        setAnswers(new Array(data.questions.length).fill(''));
        setStartTime(Date.now());
      } else {
        setError(data.error || 'Failed to fetch quiz');
      }
    } catch (err) {
      setError('Network error. Please make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(answers[currentQuestion + 1] || '');
    } else {
      // Quiz completed
      submitQuiz();
    }
  };

  const submitQuiz = async () => {
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    
    try {
      const response = await fetch(`http://localhost:3001/api/quiz/${quizId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          answers,
          userId: 'demo-user',
          timeTaken,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setResults(result);
        setQuizCompleted(true);
        // Fetch detailed results for review
        fetchDetailedResults(result.resultId);
      } else {
        setError(result.error || 'Failed to submit quiz');
      }
    } catch (err) {
      setError('Network error. Please make sure the backend server is running.');
    }
  };

  const fetchDetailedResults = async (resultId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/analytics/result/${resultId}`);
      const data = await response.json();
      
      if (response.ok) {
        setDetailedResults(data);
      }
    } catch (err) {
      console.error('Failed to fetch detailed results:', err);
    }
  };

  const getELI5Explanation = async (explanation: string) => {
    try {
      const response = await fetch('http://localhost:3001/api/quiz/eli5', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ explanation }),
      });

      const result = await response.json();
      return result.simplifiedExplanation;
    } catch (err) {
      return 'Sorry, could not generate simplified explanation.';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-300">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Error</h2>
          <p className="text-gray-300 mb-4">{error || 'Quiz not found'}</p>
          <Link 
            href="/upload"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Upload Document
          </Link>
        </div>
      </div>
    );
  }

  if (quizCompleted && results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link href="/" className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-white">Quizlo.ai</h1>
            </Link>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Results Summary */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-8 text-center mb-8">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-green-400" />
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-4">Quiz Completed!</h2>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-400">{results.score}%</div>
                <div className="text-gray-300">Final Score</div>
              </div>
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-400">{results.correctAnswers}</div>
                <div className="text-gray-300">Correct Answers</div>
              </div>
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-300">{results.totalQuestions}</div>
                <div className="text-gray-300">Total Questions</div>
              </div>
            </div>

            {/* Topic Performance */}
            {results.topicPerformance && results.topicPerformance.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-white mb-4">Performance by Topic</h3>
                <div className="space-y-2">
                  {results.topicPerformance.map((topic: any, index: number) => (
                    <div key={index} className="flex items-center justify-between bg-gray-700/30 rounded-lg p-3">
                      <span className="font-medium text-white">{topic.topic}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-300">{topic.correct}/{topic.total}</span>
                        <div className={`px-2 py-1 rounded text-xs font-medium ${
                          topic.percentage >= 80 ? 'bg-green-500/20 text-green-400' :
                          topic.percentage >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {topic.percentage}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Detailed Question Review */}
          {detailedResults && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-8">
              <h3 className="text-2xl font-bold text-white mb-6">Question Review</h3>
              
              <div className="space-y-6">
                {detailedResults.detailedAnswers?.map((answer: any, index: number) => (
                  <QuestionReview 
                    key={index}
                    questionNumber={index + 1}
                    answer={answer}
                    getELI5Explanation={getELI5Explanation}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4 mt-8">
            <Link
              href="/upload"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Take Another Quiz
            </Link>
            <Link
              href="/dashboard"
              className="border border-gray-600 text-gray-300 px-6 py-3 rounded-lg font-semibold hover:bg-gray-700/50 transition-colors"
            >
              View Dashboard
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const isAnswered = selectedAnswer !== '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-white">Quizlo.ai</h1>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-gray-300">
                <Clock className="h-4 w-4" />
                <span>{Math.floor((Date.now() - startTime) / 1000 / 60)}m</span>
              </div>
              <div className="text-gray-300">
                {currentQuestion + 1} / {quiz.questions.length}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="bg-gray-700 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-8">
          {/* Question */}
          <div className="mb-8">
            <div className="flex items-start space-x-3 mb-4">
              <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-blue-400 font-semibold">{currentQuestion + 1}</span>
              </div>
              <h2 className="text-xl font-semibold text-white leading-relaxed">
                {question.question}
              </h2>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3 mb-8">
            {question.options.map((option: string, index: number) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                  selectedAnswer === option
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-gray-600 hover:border-gray-500 bg-gray-700/30'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    selectedAnswer === option
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-400'
                  }`}>
                    {selectedAnswer === option && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5" />
                    )}
                  </div>
                  <span className="text-white">{option}</span>
                </div>
              </button>
            ))}
          </div>



          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={() => {
                if (currentQuestion > 0) {
                  setCurrentQuestion(currentQuestion - 1);
                  setSelectedAnswer(answers[currentQuestion - 1] || '');
                }
              }}
              disabled={currentQuestion === 0}
              className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg font-medium hover:bg-gray-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>

            <button
              onClick={handleNext}
              disabled={!isAnswered}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              <span>{currentQuestion === quiz.questions.length - 1 ? 'Finish Quiz' : 'Next'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}