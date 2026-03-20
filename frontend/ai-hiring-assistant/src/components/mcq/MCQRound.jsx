// src/components/mcq/MCQRound.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function MCQRound() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [attemptId, setAttemptId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [score, setScore] = useState(null);
  const [error, setError] = useState(null);

  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  // Fetch questions only once on mount
  useEffect(() => {
    let isMounted = true;

    const fetchMCQs = async () => {
      try {
        const res = await axios.get('/mcq/start');
        if (isMounted) {
          const { questions: qList, attemptId: id } = res.data;
          setQuestions(qList);
          setAttemptId(id);
          setAnswers(new Array(qList.length).fill(null));
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError('Failed to load questions. Please try again.');
          setLoading(false);
        }
      }
    };

    fetchMCQs();

    return () => {
      isMounted = false;
    };
  }, []);

  // Timer countdown
  useEffect(() => {
    if (loading || score !== null || timeLeft === 0) return;

    if (timeLeft === 0) {
      handleNext();
      return;
    }

    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, loading, score]);

  const handleNext = () => {
    // Save current answer
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = selectedAnswer;
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      // Go to next question
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(newAnswers[currentQuestion + 1] ?? null);
      setTimeLeft(30);
    } else {
      // Final question → submit
      handleSubmit(newAnswers);
    }
  };

  const handleSubmit = async (finalAnswers) => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await axios.post('/mcq/submit', { attemptId, answers: finalAnswers });
      console.log('MCQ submit success:', res.data);

      setScore(res.data.score);

      console.log('Calling refreshUser now...');
      await refreshUser();   // ← watch what happens here

      alert(`Score: ${res.data.score}/${questions.length}`);
      navigate('/profile', { replace: true });

    } catch (err) {
      console.error('MCQ submit failed:', err.response?.data || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // ────────────────────────────────────────────────────────
  // Render logic
  // ────────────────────────────────────────────────────────

  if (loading) {
    return <div className="text-center py-20 text-xl">Loading questions...</div>;
  }

  if (error) {
    return <div className="text-center py-20 text-red-600 text-xl">{error}</div>;
  }

  if (score !== null) {
    return (
      <div className="text-center py-20">
        <div className="text-8xl mb-8">✅</div>
        <h2 className="text-4xl font-bold text-green-700 mb-4">MCQ Round Complete!</h2>
        <p className="text-2xl text-gray-700 mb-6">
          Your score: <strong>{score}/{questions.length}</strong>
        </p>
        <p className="text-xl text-gray-600">Moving to Video Interview...</p>
        {/* Optional: auto-redirect after a few seconds */}
        <div className="mt-8">
          <Button
            size="lg"
            onClick={() => navigate('/video', { replace: true })}
          >
            Proceed to Video Round
          </Button>
        </div>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Progress & Timer */}
      <div className="text-center mb-10">
        <div className="text-5xl font-bold text-indigo-600 mb-4">
          Question {currentQuestion + 1} of {questions.length}
        </div>
        <div className="text-3xl font-bold text-red-600 mb-6">
          Time Left: {timeLeft}s
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className="bg-indigo-600 h-4 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-3xl shadow-2xl p-10">
        <h3 className="text-2xl font-bold text-gray-800 mb-8 text-center">{q.question}</h3>

        <div className="space-y-4">
          {q.options.map((option, i) => (
            <label
              key={i}
              className={`block p-6 rounded-xl border-2 cursor-pointer transition-all text-lg
                ${selectedAnswer === i
                  ? 'border-indigo-600 bg-indigo-50 shadow-lg'
                  : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'}`}
            >
              <input
                type="radio"
                name="answer"
                value={i}
                checked={selectedAnswer === i}
                onChange={() => setSelectedAnswer(i)}
                className="sr-only"
              />
              <div className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full border-2 mr-4 flex items-center justify-center
                    ${selectedAnswer === i ? 'border-indigo-600 bg-indigo-600' : 'border-gray-400'}`}
                >
                  {selectedAnswer === i && <div className="w-3 h-3 bg-white rounded-full" />}
                </div>
                <span className="font-medium">{option}</span>
              </div>
            </label>
          ))}
        </div>

        {/* Next / Submit Button */}
        <div className="mt-12 text-center">
          <Button
            size="lg"
            onClick={handleNext}
            disabled={selectedAnswer === null || submitting}
            loading={submitting}
          >
            {currentQuestion < questions.length - 1 ? 'Next Question →' : 'Submit MCQ'}
          </Button>
        </div>
      </div>
    </div>
  );
}