import { Upload, BookOpen, BarChart3, Brain } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-white">Quizlo.ai</h1>
            </div>
            <nav className="flex space-x-4">
              <Link href="/upload" className="text-gray-300 hover:text-white">Upload</Link>
              <Link href="/dashboard" className="text-gray-300 hover:text-white">Dashboard</Link>
              <Link href="/analytics" className="text-gray-300 hover:text-white">Analytics</Link>
              <Link href="/study-report" className="text-gray-300 hover:text-white">Study Reports</Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Transform Your Documents into 
            <span className="text-blue-400"> Smart Quizzes</span>
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Upload PDFs or YouTube videos and let AI create personalized, adaptive quizzes 
            that help you learn better with detailed explanations and performance analytics.
          </p>
          
          <div className="flex justify-center space-x-4 mb-12">
            <Link 
              href="/upload"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Get Started
            </Link>
            <Link 
              href="/analytics"
              className="border border-blue-600 text-blue-400 px-8 py-3 rounded-lg font-semibold hover:bg-blue-600/10 transition-colors"
            >
              View Analytics
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
              <Upload className="h-6 w-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Easy Upload</h3>
            <p className="text-gray-300">
              Simply upload your PDF documents or paste YouTube URLs. 
              Our AI will extract and process the content automatically.
            </p>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
              <BookOpen className="h-6 w-6 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Smart Quizzes</h3>
            <p className="text-gray-300">
              AI-generated questions with multiple difficulty levels, 
              detailed explanations, and source citations for every answer.
            </p>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="h-6 w-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Performance Analytics</h3>
            <p className="text-gray-300">
              Track your progress with detailed analytics, topic-based performance, 
              and personalized study recommendations.
            </p>
          </div>
        </div>

        {/* Unique Features */}
        <div className="mt-16 bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700">
          <h3 className="text-2xl font-bold text-white text-center mb-8">
            Unique Features That Set Us Apart
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🧠</span>
              </div>
              <h4 className="font-semibold text-white mb-2">ELI5 Mode</h4>
              <p className="text-sm text-gray-300">
                Get complex explanations simplified for easy understanding
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📚</span>
              </div>
              <h4 className="font-semibold text-white mb-2">Source Citations</h4>
              <p className="text-sm text-gray-300">
                Every answer links back to specific pages in your document
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h4 className="font-semibold text-white mb-2">Knowledge Heatmap</h4>
              <p className="text-sm text-gray-300">
                Visual breakdown of your strengths and weaknesses by topic
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📋</span>
              </div>
              <h4 className="font-semibold text-white mb-2">Study Guide Export</h4>
              <p className="text-sm text-gray-300">
                AI-generated personalized study guides for your weak areas
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}