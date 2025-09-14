'use client';

import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Clock, 
  Target, 
  AlertTriangle, 
  CheckCircle, 
  Brain,
  BarChart3,
  Calendar,
  Zap,
  Award,
  BookOpen,
  Timer
} from 'lucide-react';
import Link from 'next/link';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week');

  useEffect(() => {
    fetchAdvancedAnalytics();
  }, [timeRange]);

  const fetchAdvancedAnalytics = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/analytics/advanced/demo-user?timeRange=${timeRange}`);
      const data = await response.json();
      
      if (response.ok) {
        setAnalytics(data);
      }
    } catch (err) {
      console.error('Failed to fetch advanced analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading advanced analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-white">Quizlo.ai</h1>
            </Link>
            <nav className="flex space-x-4">
              <Link href="/" className="text-gray-300 hover:text-white">Home</Link>
              <Link href="/dashboard" className="text-gray-300 hover:text-white">Dashboard</Link>
              <Link href="/analytics" className="text-blue-400 font-medium">Analytics</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Advanced Analytics</h2>
            <p className="text-gray-400">Deep insights into your learning performance</p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-gray-400">Time Range:</span>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="week">Week</option>
              <option value="month">Month</option>
              <option value="all">All Time</option>
            </select>
          </div>
        </div>

        {/* Core Performance Metrics */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-white mb-4">Core Performance Metrics</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-blue-400" />
                  <span className="text-gray-300">Overall Mastery Score</span>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="relative w-20 h-20">
                  <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#374151"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="3"
                      strokeDasharray={`${(analytics?.overallScore || 78)}, 100`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">{analytics?.overallScore || 78}%</span>
                  </div>
                </div>
                <div>
                  <div className="text-green-400 text-sm flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    +5% this week
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Timer className="h-5 w-5 text-yellow-400" />
                  <span className="text-gray-300">Avg Time per Question</span>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-3xl font-bold text-white">{analytics?.avgTimePerQuestion || 45}s</div>
                <div className="text-green-400 text-sm flex items-center">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  4s improvement
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5 text-green-400" />
                  <span className="text-gray-300">Completion Rate</span>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-3xl font-bold text-white">{analytics?.completionRate || 85}%</div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-400 h-2 rounded-full" 
                    style={{ width: `${analytics?.completionRate || 85}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <Brain className="h-6 w-6 mr-2 text-purple-400" />
            AI Recommendations
          </h3>
          <div className="space-y-4">
            <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5" />
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-red-400 font-medium">Priority</span>
                  </div>
                  <p className="text-gray-300">Focus on Deep Learning fundamentals - 45% accuracy needs improvement</p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <Clock className="h-5 w-5 text-yellow-400 mt-0.5" />
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-yellow-400 font-medium">Timing</span>
                  </div>
                  <p className="text-gray-300">You're spending too much time on basic questions - trust your knowledge</p>
                </div>
              </div>
            </div>

            <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <Zap className="h-5 w-5 text-green-400 mt-0.5" />
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-green-400 font-medium">Strength</span>
                  </div>
                  <p className="text-gray-300">Excellent progress in ML Basics - ready for advanced topics</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Recent Quiz Performance */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Recent Quiz Performance</h3>
              <span className="text-gray-400 text-sm">{timeRange}</span>
            </div>
            
            <div className="space-y-4">
              {[
                { name: 'Machine Learning Basics', time: '2 hours ago', mistakes: 2, citations: 3, score: 85, color: 'text-green-400' },
                { name: 'Neural Networks', time: '1 day ago', mistakes: 4, citations: 5, score: 72, color: 'text-yellow-400' },
                { name: 'Data Preprocessing', time: '2 days ago', mistakes: 1, citations: 2, score: 91, color: 'text-green-400' },
                { name: 'Deep Learning', time: '3 days ago', mistakes: 5, citations: 4, score: 68, color: 'text-red-400' }
              ].map((quiz, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      quiz.score >= 80 ? 'bg-green-400' : quiz.score >= 60 ? 'bg-yellow-400' : 'bg-red-400'
                    }`}></div>
                    <div>
                      <p className="font-medium text-white">{quiz.name}</p>
                      <p className="text-sm text-gray-400">
                        {quiz.time} • {quiz.mistakes} mistakes • {quiz.citations} source citations
                      </p>
                    </div>
                  </div>
                  <div className={`text-lg font-bold ${quiz.color}`}>
                    {quiz.score}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mistake Analysis */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-6">Mistake Analysis</h3>
            
            <div className="space-y-4">
              {[
                { topic: 'Machine Learning Basics', score: 85, mistakes: 2 },
                { topic: 'Neural Networks', score: 72, mistakes: 4 },
                { topic: 'Data Preprocessing', score: 91, mistakes: 1 },
                { topic: 'Deep Learning', score: 68, mistakes: 5 }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-white font-medium">{item.topic}</span>
                    <div className="flex space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className={`w-2 h-2 rounded-full ${
                            i < item.mistakes ? 'bg-red-400' : 'bg-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className={`font-bold ${
                    item.score >= 80 ? 'text-green-400' : item.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {item.score}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Adaptive Difficulty Progression & Conceptual Knowledge Heatmap */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Adaptive Difficulty Progression */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-6">Adaptive Difficulty Progression</h3>
            
            <div className="space-y-3">
              {[
                { question: 1, level: 3, filled: 3 },
                { question: 2, level: 4, filled: 4 },
                { question: 3, level: 3, filled: 3 },
                { question: 4, level: 5, filled: 5 },
                { question: 5, level: 4, filled: 4 },
                { question: 6, level: 3, filled: 3 },
                { question: 7, level: 4, filled: 4 },
                { question: 8, level: 5, filled: 5 }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-gray-300">Question {item.question}</span>
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className={`w-3 h-3 rounded ${
                            i < item.filled ? 'bg-blue-400' : 'bg-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-gray-400 text-sm">Level {item.level}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Conceptual Knowledge Heatmap */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-6">Conceptual Knowledge Heatmap</h3>
            
            <div className="space-y-4">
              {[
                { topic: 'Machine Learning Basics', percentage: 92, questions: 15, color: 'bg-green-400' },
                { topic: 'Neural Networks', percentage: 68, questions: 12, color: 'bg-yellow-400' },
                { topic: 'Deep Learning', percentage: 45, questions: 8, color: 'bg-red-400' },
                { topic: 'Data Preprocessing', percentage: 88, questions: 10, color: 'bg-green-400' },
                { topic: 'Computer Vision', percentage: 72, questions: 6, color: 'bg-yellow-400' },
                { topic: 'Natural Language Processing', percentage: 55, questions: 4, color: 'bg-red-400' }
              ].map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">{item.topic}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-400 text-sm">{item.questions} questions</span>
                      <span className={`font-bold ${
                        item.percentage >= 80 ? 'text-green-400' : 
                        item.percentage >= 60 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${item.color}`}
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}