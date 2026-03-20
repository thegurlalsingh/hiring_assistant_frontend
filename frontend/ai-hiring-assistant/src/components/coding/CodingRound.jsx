// src/components/coding/CodingRound.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';


  
const languages = [
  { value: 'javascript', label: 'JavaScript', mode: 'javascript' },
  { value: 'python', label: 'Python', mode: 'python' },
  { value: 'cpp', label: 'C++', mode: 'cpp' },
  { value: 'java', label: 'Java', mode: 'java' },
];

const defaultCode = {
  javascript: '// Write your solution here\nfunction solution() {\n  // code\n}',
  python: '# Write your solution here\ndef solution():\n    pass',
  cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\n// Write your solution here\nint main() {\n    // code\n    return 0;\n}',
  java: 'public class Solution {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}',
};

export default function CodingRound() {
  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(defaultCode.javascript);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [attemptId, setAttemptId] = useState(null);

  const { refreshUser } = useAuth();

  useEffect(() => {
    axios.get('/coding/start')
      .then(res => {
        const p = res.data.problem;
        setProblem(p);
        // Use starter code if provided, else default
        setCode(p.starterCode?.[language] || defaultCode[language]);
        setLoading(false);
        setAttemptId(res.data.attemptId);
      })
      .catch(() => {
        setError('Failed to load problem');
        setLoading(false);
      });
  }, []);

  // Update code when language changes
  useEffect(() => {
    if (problem) {
      setCode(problem.starterCode?.[language] || defaultCode[language]);
    }
  }, [language, problem]);

  const handleRun = async () => {
    setRunning(true);
    setResult(null);
    setError('');

    try {
      const res = await axios.post('/coding/run', { code, attemptId });
      console.log(code);
      setResult(res.data);
    } catch (err) {
      setError('Execution failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (submitted) return;

    setSubmitting(true);
    setError('');

    try {
      const res = await axios.post('/coding/submit', { attemptId, code });
      setResult(res.data);
      setSubmitted(true);
      console.log('Calling refreshUser now...');
      await refreshUser();
      navigate('/profile', { replace: true });
    } catch (err) {
      setError('Submit failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-2xl">Loading challenge...</div>;

  return (
    <div className="max-w-7xl mx-auto px-6">
      <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
        Coding Challenge
      </h2>

      {/* Language Selector */}
      <div className="text-center mb-8">
        <label className="text-xl font-semibold mr-4">Select Language:</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          disabled={submitted}
          className="px-6 py-3 text-lg rounded-xl border-2 border-indigo-600 focus:ring-4 focus:ring-indigo-300"
        >
          {languages.map(lang => (
            <option key={lang.value} value={lang.value}>{lang.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-10">
        {/* Problem */}
        <div className="bg-white rounded-3xl shadow-xl p-10">
          <h3 className="text-2xl font-bold text-indigo-700 mb-4">{problem?.title}</h3>
          <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
            {problem?.description}
          </p>
          {problem?.testCases && (
            <div className="mt-8">
              <h4 className="text-xl font-semibold mb-4">Sample Test Cases:</h4>
              {problem.testCases.filter(t => !t.hidden).map((t, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p><strong>Input:</strong> <code className="bg-gray-200 px-2 rounded">{t.input}</code></p>
                  <p><strong>Expected:</strong> <code className="bg-gray-200 px-2 rounded">{t.expectedOutput}</code></p>
                </div>
              ))}
              <p className="text-sm text-gray-500">
                {problem.testCases.filter(t => t.hidden).length} hidden test cases on submission.
              </p>
            </div>
          )}
        </div>

        {/* Editor */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="bg-gray-800 text-white px-6 py-4 font-medium flex justify-between">
            <span>{languages.find(l => l.value === language)?.label || 'Code'}</span>
            {submitted && <span className="text-green-400">✓ Submitted</span>}
          </div>
          <div className="h-96">
            <Editor
              height="100%"
              language={languages.find(l => l.value === language)?.mode || 'javascript'}
              value={code}
              onChange={(value) => !submitted && setCode(value || '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 16,
                readOnly: submitted,
                scrollBeyondLastLine: false,
                wordWrap: 'on',
              }}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="bg-white rounded-3xl shadow-xl p-10 mb-10 text-center">
          <h3 className="text-3xl font-bold mb-6">{submitted ? 'Final Score' : 'Test Results'}</h3>
          <p className="text-6xl font-bold text-indigo-600 mb-4">
            {result.passed} / {result.total}
          </p>
          {result.passed === result.total ? (
            <p className="text-3xl text-green-600">Perfect! All tests passed! 🎉</p>
          ) : (
            <p className="text-2xl text-orange-600">Keep improving!</p>
          )}
        </div>
      )}

      {/* Buttons */}
      <div className="text-center space-y-6">
        {!submitted && (
          <>
            <Button size="lg" onClick={handleRun} loading={running}>
              Run Code
            </Button>
            <div className="my-6">
              <Button size="lg" variant="success" onClick={handleSubmit} loading={submitting}>
                Submit Final Solution
              </Button>
            </div>
          </>
        )}

        {submitted && (
          <div className="py-20">
            <div className="text-8xl mb-8">✅</div>
            <h2 className="text-4xl font-bold text-green-700 mb-4">Coding Round Complete!</h2>
            <p className="text-2xl text-gray-600">Thank you for completing the interview!</p>
          </div>
        )}

        {error && <p className="text-red-600 text-xl">{error}</p>}
      </div>
    </div>
  );
}




//coding question infinite reload problem