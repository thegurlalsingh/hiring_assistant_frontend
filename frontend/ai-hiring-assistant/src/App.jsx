// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ResumePage from './pages/ResumePage.jsx';
import MCQPage from './pages/MCQPage.jsx';
import VideoPage from './pages/VideoPage.jsx';
import CodingPage from './pages/CodingPage.jsx';
import  ResultPage from './pages/ResultPage.jsx';
import MainPage from './pages/MainPage.jsx'
import StepGuard from './components/common/StepGuard.jsx';
import ProctoredLayout from './components/protection/Protected.jsx'
import { useEffect } from 'react';

// function ProtectedRoute({ children }) {
//   const { user, loading } = useAuth();
//   if (loading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
//   return user ? children : <Navigate to="/login" />;
// }

function App() {

  useEffect(() => {
    const activeRoundPaths = ['/resume', '/mcq', '/video', '/coding'];

    const handleBeforeUnload = (event) => {
      // Use window.location.pathname instead of useLocation()
      const isActiveRound = activeRoundPaths.includes(window.location.pathname);

      if (isActiveRound) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []); 
  
  return (
    
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainPage />}/>
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<StepGuard allowedSteps={['info', 'mcq', 'video', 'coding', 'completed']}><Dashboard /></StepGuard>} />
          <Route path="/resume" element={<StepGuard allowedSteps={['info']}><ResumePage /></StepGuard>} />
          <Route path="/mcq" element={<StepGuard allowedSteps={['mcq']}><MCQPage /></StepGuard>} />
          <Route path="/video" element={<StepGuard allowedSteps={['video']}><VideoPage /></StepGuard>} />
          <Route path="/coding" element={<StepGuard allowedSteps={['coding']}><CodingPage /></StepGuard>} />
          <Route path="/results" element={<StepGuard allowedSteps={['completed']}><ResultPage /></StepGuard>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;