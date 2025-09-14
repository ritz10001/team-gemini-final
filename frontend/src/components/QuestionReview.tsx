'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, Lightbulb, Loader2 } from 'lucide-react';

interface QuestionReviewProps {
  questionNumber: number;
  answer: {
    question: string;
    options: string[];
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
    topic: string;
  };
  getELI5Explanation: (explanation: string) => Promise<string>;
}

export default function QuestionReview({ questionNumber, answer, getELI5Explanation }: QuestionReviewProps) {
  const [showELI5, setShowELI5] = useState(false);
  const [eli5Explanation, setEli5Explanation] = useState('');
  const [loadingELI5, setLoadingELI5] = useState(false);

  const handleELI5Click = async () => {
    if (showELI5) {
      setShowELI5(false);
      return;
    }

    setLoadingELI5(true);
    try {
      const simplified = await getELI5Explanation(answer.explanation);
      setEli5Explanation(simplified);
      setShowELI5(true);
    } catch (err) {
      setEli5Explanation('Sorry, could not generate simplified explanation.');
      setShowELI5(true);
    } finally {
      setLoadingELI5(false);
    }
  };

  return (
    <div className={`border-l-4 pl-6 py-4 ${
      answer.isCorrect ? 'border-green-400 bg-green-900/10' : 'border-red-400 bg-red-900/10'
    }`}>
      {/* Question Header */}
      <div className="flex items-start space-x-3 mb-4">
        <div className="flex-shrink-0">
          {answer.isCorrect ? (
            <CheckCircle className="h-6 w-6 text-green-400" />
          ) : (
            <XCircle className="h-6 w-6 text-red-400" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <span className="font-semibold text-white">Question {questionNumber}</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              answer.isCorrect ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {answer.isCorrect ? 'Correct' : 'Incorrect'}
            </span>
            <span className="px-2 py-1 bg-gray-600/50 text-gray-300 rounded-full text-xs font-medium">
              {answer.topic}
            </span>
          </div>
          <p className="text-white font-medium mb-3">{answer.question}</p>
        </div>
      </div>

      {/* Answer Options */}
      <div className="ml-9 space-y-2 mb-4">
        {answer.options.map((option: string, index: number) => (
          <div
            key={index}
            className={`p-3 rounded-lg border ${
              option === answer.correctAnswer
                ? 'border-green-400 bg-green-500/10'
                : option === answer.userAnswer && !answer.isCorrect
                ? 'border-red-400 bg-red-500/10'
                : 'border-gray-600 bg-gray-700/30'
            }`}
          >
            <div className="flex items-center space-x-2">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                option === answer.correctAnswer
                  ? 'border-green-400 bg-green-400'
                  : option === answer.userAnswer && !answer.isCorrect
                  ? 'border-red-400 bg-red-400'
                  : 'border-gray-400'
              }`}>
                {(option === answer.correctAnswer || (option === answer.userAnswer && !answer.isCorrect)) && (
                  <div className="w-2 h-2 bg-white rounded-full" />
                )}
              </div>
              <span className="text-white">{option}</span>
              {option === answer.correctAnswer && (
                <span className="text-green-400 text-sm font-medium">✓ Correct</span>
              )}
              {option === answer.userAnswer && !answer.isCorrect && (
                <span className="text-red-400 text-sm font-medium">✗ Your Answer</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Explanation */}
      <div className="ml-9">
        <div className="bg-gray-700/30 rounded-lg p-4 border border-gray-600">
          <h4 className="font-semibold text-white mb-2">Explanation:</h4>
          <p className="text-gray-300 mb-4">{answer.explanation}</p>
          
          {/* ELI5 Button */}
          <button
            onClick={handleELI5Click}
            disabled={loadingELI5}
            className="flex items-center space-x-2 text-sm bg-yellow-500/20 text-yellow-400 px-3 py-2 rounded-full hover:bg-yellow-500/30 transition-colors disabled:opacity-50"
          >
            {loadingELI5 ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lightbulb className="h-4 w-4" />
            )}
            <span>
              {loadingELI5 ? 'Generating...' : showELI5 ? 'Hide ELI5' : 'Explain Like I\'m 5'}
            </span>
          </button>

          {/* ELI5 Explanation */}
          {showELI5 && eli5Explanation && (
            <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
              <div className="flex items-start space-x-2">
                <span className="text-lg">🧠</span>
                <div>
                  <h5 className="font-medium text-yellow-400 mb-1">Simple Explanation:</h5>
                  <p className="text-gray-300 text-sm">{eli5Explanation}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}