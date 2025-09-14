'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2, Settings, Play, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function GenerateQuizPage() {
    const searchParams = useSearchParams();
    const documentId = searchParams.get('documentId');

    const [document, setDocument] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [quizResult, setQuizResult] = useState<any>(null);
    const [error, setError] = useState('');

    // Quiz settings
    const [questionCount, setQuestionCount] = useState(10);
    const [difficulty, setDifficulty] = useState('medium');

    useEffect(() => {
        if (documentId) {
            fetchDocumentStatus();
        }
    }, [documentId]);

    const fetchDocumentStatus = async () => {
        try {
            const response = await fetch(`http://localhost:3001/api/documents/${documentId}/status`);
            const data = await response.json();

            if (response.ok) {
                setDocument(data);
            } else {
                setError(data.error || 'Failed to fetch document');
            }
        } catch (err) {
            setError('Network error. Please make sure the backend server is running.');
        } finally {
            setLoading(false);
        }
    };

    const generateQuiz = async () => {
        setGenerating(true);
        setError('');

        try {
            const response = await fetch('http://localhost:3001/api/quiz/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    documentId,
                    userId: 'demo-user',
                    questionCount,
                    difficulty,
                }),
            });

            const result = await response.json();

            if (response.ok) {
                setQuizResult(result);
                // Start polling for quiz generation status
                pollQuizStatus(result.quizId);
            } else {
                setError(result.error || 'Quiz generation failed');
            }
        } catch (err) {
            setError('Network error. Please make sure the backend server is running.');
        } finally {
            setGenerating(false);
        }
    };

    const pollQuizStatus = async (quizId: string) => {
        const checkStatus = async () => {
            try {
                const response = await fetch(`http://localhost:3001/api/quiz/${quizId}/status`);
                const status = await response.json();

                if (status.status === 'READY') {
                    setQuizResult(prev => ({ ...prev, status: 'READY' }));
                } else if (status.status === 'ERROR') {
                    setError(status.generationError || 'Quiz generation failed');
                } else {
                    // Still generating, check again in 3 seconds
                    setTimeout(checkStatus, 3000);
                }
            } catch (err) {
                console.error('Quiz status check failed:', err);
            }
        };

        checkStatus();
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 text-blue-500 animate-spin mx-auto mb-4" />
                    <p className="text-gray-300">Loading document...</p>
                </div>
            </div>
        );
    }

    if (!documentId || error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-white mb-2">Error</h2>
                    <p className="text-gray-300 mb-4">{error || 'Document ID is required'}</p>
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
                            <Link href="/dashboard" className="text-gray-300 hover:text-white">Dashboard</Link>
                        </nav>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {!quizResult ? (
                    <div className="space-y-8">
                        {/* Document Info */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-6">
                            <h2 className="text-2xl font-bold text-white mb-4">Generate Quiz</h2>
                            <div className="bg-gray-700/30 rounded-lg p-4">
                                <h3 className="font-semibold text-white mb-2">Document: {document?.title}</h3>
                                <p className="text-gray-300">Status: {document?.status}</p>
                                <p className="text-gray-300">Total Chunks: {document?.totalChunks}</p>
                            </div>
                        </div>

                        {/* Quiz Settings */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-6">
                            <div className="flex items-center space-x-2 mb-6">
                                <Settings className="h-6 w-6 text-blue-400" />
                                <h3 className="text-xl font-semibold text-white">Quiz Settings</h3>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Question Count */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Number of Questions
                                    </label>
                                    <select
                                        value={questionCount}
                                        onChange={(e) => setQuestionCount(Number(e.target.value))}
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value={5}>5 Questions</option>
                                        <option value={10}>10 Questions</option>
                                        <option value={15}>15 Questions</option>
                                        <option value={20}>20 Questions</option>
                                    </select>
                                </div>

                                {/* Difficulty */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Difficulty Level
                                    </label>
                                    <select
                                        value={difficulty}
                                        onChange={(e) => setDifficulty(e.target.value)}
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="easy">Easy</option>
                                        <option value="medium">Medium</option>
                                        <option value="hard">Hard</option>
                                    </select>
                                </div>
                            </div>

                            {/* Generate Button */}
                            <button
                                onClick={generateQuiz}
                                disabled={generating || document?.status !== 'COMPLETED'}
                                className="w-full mt-6 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                            >
                                {generating ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        <span>Generating Quiz...</span>
                                    </>
                                ) : (
                                    <>
                                        <Play className="h-5 w-5" />
                                        <span>Generate Quiz</span>
                                    </>
                                )}
                            </button>

                            {document?.status !== 'COMPLETED' && (
                                <p className="text-sm text-yellow-400 mt-2 text-center">
                                    Document is still processing. Please wait before generating a quiz.
                                </p>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-8 text-center">
                        {quizResult.status === 'GENERATING' && (
                            <div className="space-y-4">
                                <Loader2 className="h-16 w-16 text-blue-500 animate-spin mx-auto" />
                                <h3 className="text-xl font-semibold text-white">Generating Your Quiz</h3>
                                <p className="text-gray-300">
                                    Our AI is creating personalized questions based on your document. This may take a few moments.
                                </p>
                            </div>
                        )}

                        {quizResult.status === 'READY' && (
                            <div className="space-y-4">
                                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                                    <span className="text-2xl">🎉</span>
                                </div>
                                <h3 className="text-xl font-semibold text-white">Quiz Ready!</h3>
                                <p className="text-gray-300">
                                    Your personalized quiz has been generated with {questionCount} questions at {difficulty} difficulty.
                                </p>
                                <div className="flex justify-center space-x-4">
                                    <Link
                                        href={`/quiz/take?quizId=${quizResult.quizId}`}
                                        className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                                    >
                                        Start Quiz
                                    </Link>
                                    <button
                                        onClick={() => {
                                            setQuizResult(null);
                                        }}
                                        className="border border-gray-600 text-gray-300 px-6 py-3 rounded-lg font-semibold hover:bg-gray-700/50 transition-colors"
                                    >
                                        Generate Another
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Error Display */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2">
                        <AlertCircle className="h-5 w-5 text-red-500" />
                        <p className="text-red-700">{error}</p>
                    </div>
                )}
            </main>
        </div>
    );
}