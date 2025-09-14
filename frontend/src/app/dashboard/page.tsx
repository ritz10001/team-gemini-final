'use client';

import { useState, useEffect } from 'react';
import { FileText, TrendingUp, BookOpen, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [documents, setDocuments] = useState([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAllTopics, setShowAllTopics] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch user documents
      const docsResponse = await fetch('http://localhost:3001/api/documents/user/demo-user');
      const docsData = await docsResponse.json();
      
      if (docsResponse.ok) {
        setDocuments(docsData.documents || []);
      }

      // Fetch user analytics
      const analyticsResponse = await fetch('http://localhost:3001/api/analytics/user/demo-user');
      const analyticsData = await analyticsResponse.json();
      
      if (analyticsResponse.ok) {
        setAnalytics(analyticsData);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading dashboard...</p>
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
              <Link href="/upload" className="text-gray-300 hover:text-white">Upload</Link>
              <Link href="/dashboard" className="text-blue-400 font-medium">Dashboard</Link>
              <Link href="/analytics" className="text-gray-300 hover:text-white">Analytics</Link>
              <Link href="/study-report" className="text-gray-300 hover:text-white">Study Reports</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Dashboard</h2>
          <p className="text-gray-300">Track your learning progress and manage your documents</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Link
            href="/upload"
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4 hover:bg-gray-700/50 transition-all"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <span className="text-blue-400">📄</span>
              </div>
              <div>
                <p className="font-medium text-white">Upload Document</p>
                <p className="text-sm text-gray-300">Add new content</p>
              </div>
            </div>
          </Link>

          <Link
            href="/study-report"
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4 hover:bg-gray-700/50 transition-all"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <span className="text-green-400">📊</span>
              </div>
              <div>
                <p className="font-medium text-white">Study Reports</p>
                <p className="text-sm text-gray-300">Download guides</p>
              </div>
            </div>
          </Link>

          <Link
            href="/analytics"
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4 hover:bg-gray-700/50 transition-all"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <span className="text-purple-400">📈</span>
              </div>
              <div>
                <p className="font-medium text-white">Advanced Analytics</p>
                <p className="text-sm text-gray-300">AI insights</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Stats Overview */}
        {analytics && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-300">Total Quizzes</p>
                  <p className="text-2xl font-bold text-white">{analytics.totalQuizzes}</p>
                </div>
                <BookOpen className="h-8 w-8 text-blue-400" />
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-300">Average Score</p>
                  <p className="text-2xl font-bold text-white">{analytics.averageScore}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-400" />
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-300">Documents</p>
                  <p className="text-2xl font-bold text-white">{documents.length}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-400" />
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-300">Strong Topics</p>
                  <p className="text-2xl font-bold text-white">{analytics.strongTopics?.length || 0}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-purple-400" />
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Documents */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Your Documents</h3>
              <Link 
                href="/upload"
                className="text-blue-400 hover:text-blue-300 font-medium text-sm"
              >
                Upload New
              </Link>
            </div>

            {documents.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-300 mb-4">No documents uploaded yet</p>
                <Link 
                  href="/upload"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Upload Your First Document
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.slice(0, 5).map((doc: any) => (
                  <div key={doc._id} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-red-400" />
                      <div>
                        <p className="font-medium text-white">{doc.title}</p>
                        <p className="text-sm text-gray-300">
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        doc.status === 'COMPLETED' ? 'bg-green-500/20 text-green-400' :
                        doc.status === 'PROCESSING' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {doc.status}
                      </span>
                      {doc.status === 'COMPLETED' && (
                        <Link
                          href={`/quiz/generate?documentId=${doc._id}`}
                          className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                        >
                          Generate Quiz
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Quiz Results */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-6">Recent Quiz Results</h3>

            {!analytics || analytics.totalQuizzes === 0 ? (
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-300 mb-4">No quizzes taken yet</p>
                <p className="text-sm text-gray-400">Upload a document and generate your first quiz!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {analytics.recentResults?.map((result: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <div>
                      <p className="font-medium text-white">{result.quizTitle}</p>
                      <p className="text-sm text-gray-300">
                        {new Date(result.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        result.score >= 80 ? 'text-green-400' :
                        result.score >= 60 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {result.score}%
                      </div>
                      <p className="text-sm text-gray-300">
                        {result.correctAnswers}/{result.totalQuestions}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Topic Performance Heatmap */}
        {analytics && analytics.topicPerformance && analytics.topicPerformance.length > 0 && (
          <div className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Knowledge Heatmap</h3>
              {analytics.topicPerformance.length > 8 && (
                <button
                  onClick={() => setShowAllTopics(!showAllTopics)}
                  className="text-blue-400 hover:text-blue-300 font-medium text-sm"
                >
                  {showAllTopics ? 'Show Less' : `See More (${analytics.topicPerformance.length - 8} more)`}
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {(showAllTopics ? analytics.topicPerformance : analytics.topicPerformance.slice(0, 8))
                .map((topic: any, index: number) => (
                <div key={index} className="text-center">
                  <div className={`w-full h-20 rounded-lg flex items-center justify-center mb-2 transition-all duration-200 ${
                    topic.percentage >= 80 ? 'bg-green-500/20 hover:bg-green-500/30' :
                    topic.percentage >= 60 ? 'bg-yellow-500/20 hover:bg-yellow-500/30' :
                    'bg-red-500/20 hover:bg-red-500/30'
                  }`}>
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${
                        topic.percentage >= 80 ? 'text-green-400' :
                        topic.percentage >= 60 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {topic.percentage}%
                      </div>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-white truncate" title={topic.topic}>
                    {topic.topic}
                  </p>
                  <p className="text-xs text-gray-300">{topic.correct}/{topic.total}</p>
                </div>
              ))}
            </div>

            {/* Show expansion animation for new topics */}
            {showAllTopics && analytics.topicPerformance.length > 8 && (
              <div className="mt-4 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                <p className="text-sm text-blue-400 text-center">
                  Showing all {analytics.topicPerformance.length} topics. 
                  <span className="font-medium"> Green</span> = Strong (80%+), 
                  <span className="font-medium"> Yellow</span> = Good (60-79%), 
                  <span className="font-medium"> Red</span> = Needs Work (&lt;60%)
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}