import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const steps = [
  { id: 'info', name: 'Resume', path: '/resume' },
  { id: 'mcq', name: 'MCQ Test', path: '/mcq' },
  { id: 'video', name: 'Video Interview', path: '/video' },
  { id: 'coding', name: 'Coding Challenge', path: '/coding' },
  { id: 'completed', name: 'Results', path: '/results' }
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const currentStepIndex = steps.findIndex(s => s.id === user.currentStep);
  const isCompleted = user.currentStep === 'completed';

  const getCardStyle = (index) => {
    if (index < currentStepIndex) {
      return "bg-green-100 border-4 border-green-500 shadow-lg cursor-pointer hover:shadow-xl";
    }
    if (index === currentStepIndex) {
      return "bg-indigo-100 border-4 border-indigo-600 shadow-2xl scale-105 cursor-pointer";
    }
    return "bg-gray-100 border-4 border-gray-300 opacity-60 cursor-not-allowed";
  };

  const getStatusText = (index) => {
    if (index < currentStepIndex) return "Completed ✅";
    if (index === currentStepIndex) return "In Progress ⏳";
    return "Locked 🔒";
  };

  const handleCardClick = (step, index) => {
    if (index > currentStepIndex || index < currentStepIndex) {
    }
    else{
      navigate(step.path);
    }
    
  };

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold bg-indigo-600 bg-clip-text text-transparent">
            Botfolio
          </h1>
          <div className="flex items-center gap-6">
            <span className="text-gray-700 hidden md:block">Welcome, <strong>{user.name}</strong></span>
            <button onClick={logout} className="text-red-600 hover:text-red-800 font-medium">
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">
        
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-20">
        <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">
          Your Interview Journey
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div
              key={step.id}
              onClick={() => handleCardClick(step, index)}
              className={`p-10 rounded-3xl text-center transition-all ${getCardStyle(index)}`}
            >
              <div className="text-6xl mb-6">
                {index < currentStepIndex ? '✅' : index + 1}
              </div>
              <h3 className="text-2xl font-bold mb-4">{step.name}</h3>
              <p className="text-lg font-medium text-gray-700">
                {getStatusText(index)}
              </p>
              {index === currentStepIndex && (
                <p className="mt-4 text-indigo-700 font-semibold">Click to continue →</p>
              )}
            </div>
          ))}
        </div>

        {isCompleted && (
          <div className="mt-20 text-center">
            <div className="text-8xl mb-8">🎉</div>
            <h2 className="text-5xl font-bold text-green-700 mb-4">Interview Completed!</h2>
            <p className="text-2xl text-gray-700">Thank you for your time. We will review your submission and get back soon.</p>
          </div>
        )}
      </div>
    </div>
  );
}