// src/pages/ResultsPage.jsx
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function ResultsPage() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('results')
      .then(res => {
        setResults(res.data.results);
        setLoading(false);
      })
      .catch(() => {
        setResults({ error: 'Failed to load results' });
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20 text-3xl">Loading results...</div>;
  if (results?.error) return <div className="text-center py-20 text-red-600 text-2xl">{results.error}</div>;

  const { name, mcq, video, coding, overall } = results;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 py-16">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="text-8xl mb-8">🎉</div>
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Congratulations, {name}!
          </h1>
          <p className="text-2xl text-gray-600">
            Interview Completed Successfully
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-10 mb-12 text-center">
          <h2 className="text-3xl font-bold mb-6">Overall Score</h2>
          <div className="text-7xl font-bold text-indigo-600 mb-4">
            {overall.percentage}%
          </div>
          <p className="text-2xl text-gray-700">
            Combined Performance Across All Rounds
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
            <div className="text-5xl mb-4">📝</div>
            <h3 className="text-2xl font-bold mb-4">MCQ Round</h3>
            <p className="text-4xl font-bold text-indigo-600">
              {mcq.score}/{mcq.total}
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
            <div className="text-5xl mb-4">🎥</div>
            <h3 className="text-2xl font-bold mb-4">Video Interview</h3>
            <p className="text-4xl font-bold text-indigo-600">
              {video.score}/100
            </p>
            <p className="text-sm text-gray-500 mt-4 italic">"{video.feedback}"</p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
            <div className="text-5xl mb-4">💻</div>
            <h3 className="text-2xl font-bold mb-4">Coding Challenge</h3>
            <p className="text-4xl font-bold text-indigo-600">
              {coding.passed}/{coding.total}
            </p>
            <p className="text-sm text-gray-500 mt-4 italic">"{coding.feedback}"</p>
          </div>
        </div>

        <div className="mt-20 text-center bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-12 text-white">
          <h2 className="text-4xl font-bold mb-6">Thank You!</h2>
          <p className="text-xl leading-relaxed max-w-3xl mx-auto">
            Your interview has been submitted. Our team will review your performance and get back to you soon.
          </p>
          <p className="text-2xl mt-10 font-semibold">Best of luck! 🚀</p>
        </div>
      </div>
    </div>
  );
}