'use client';

import { useState } from 'react';
import { Upload, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Please select a PDF file');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('userId', 'demo-user'); // We'll add proper auth later

      const response = await fetch('http://localhost:3001/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setUploadResult(result);
        // Start polling for processing status
        pollProcessingStatus(result.documentId);
      } else {
        setError(result.error || 'Upload failed');
      }
    } catch (err) {
      setError('Network error. Please make sure the backend server is running.');
    } finally {
      setUploading(false);
    }
  };

  const pollProcessingStatus = async (documentId: string) => {
    const checkStatus = async () => {
      try {
        const response = await fetch(`http://localhost:3001/api/documents/${documentId}/status`);
        const status = await response.json();

        if (status.status === 'COMPLETED') {
          setUploadResult(prev => ({ ...prev, status: 'COMPLETED' }));
        } else if (status.status === 'ERROR') {
          setError(status.processingError || 'Processing failed');
        } else {
          // Still processing, check again in 2 seconds
          setTimeout(checkStatus, 2000);
        }
      } catch (err) {
        console.error('Status check failed:', err);
      }
    };

    checkStatus();
  };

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
              <Link href="/analytics" className="text-gray-300 hover:text-white">Analytics</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">Upload Your Document</h2>
          <p className="text-lg text-gray-300">
            Upload a PDF file to generate an AI-powered quiz
          </p>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 p-8">
          {!uploadResult ? (
            <div className="space-y-6">
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center hover:border-blue-400 transition-colors bg-gray-700/30">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-white mb-2">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-gray-300">PDF files only (max 10MB)</p>
                </label>
              </div>

              {/* Selected File */}
              {file && (
                <div className="flex items-center space-x-3 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
                  <FileText className="h-8 w-8 text-red-400" />
                  <div className="flex-1">
                    <p className="font-medium text-white">{file.name}</p>
                    <p className="text-sm text-gray-300">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="flex items-center space-x-2 p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-red-400" />
                  <p className="text-red-300">{error}</p>
                </div>
              )}

              {/* Upload Button */}
              <button
                onClick={handleUpload}
                disabled={!file || uploading}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Uploading & Processing...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5" />
                    <span>Upload & Process</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="text-center space-y-6">
              {/* Processing Status */}
              {uploadResult.status === 'PROCESSING' && (
                <div className="space-y-4">
                  <Loader2 className="h-16 w-16 text-indigo-600 animate-spin mx-auto" />
                  <h3 className="text-xl font-semibold text-gray-900">Processing Your Document</h3>
                  <p className="text-gray-600">
                    We're analyzing your PDF and preparing it for quiz generation. This may take a few moments.
                  </p>
                </div>
              )}

              {/* Completed Status */}
              {uploadResult.status === 'COMPLETED' && (
                <div className="space-y-4">
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
                  <h3 className="text-xl font-semibold text-gray-900">Document Processed Successfully!</h3>
                  <p className="text-gray-600">
                    Your document is ready. You can now generate quizzes from it.
                  </p>
                  <div className="flex justify-center space-x-4">
                    <Link
                      href={`/quiz/generate?documentId=${uploadResult.documentId}`}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Generate Quiz
                    </Link>
                    <button
                      onClick={() => {
                        setUploadResult(null);
                        setFile(null);
                      }}
                      className="border border-gray-600 text-gray-300 px-6 py-3 rounded-lg font-semibold hover:bg-gray-700/50 transition-colors"
                    >
                      Upload Another
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-900/20 border border-blue-500/30 rounded-lg p-6">
          <h3 className="font-semibold text-blue-400 mb-2">How it works:</h3>
          <ol className="list-decimal list-inside space-y-1 text-gray-300">
            <li>Upload your PDF document (textbooks, research papers, notes)</li>
            <li>Our AI analyzes and chunks the content for optimal processing</li>
            <li>Generate customized quizzes with different difficulty levels</li>
            <li>Take quizzes and get detailed explanations with source citations</li>
            <li>Track your performance and get personalized study recommendations</li>
          </ol>
        </div>
      </main>
    </div>
  );
}