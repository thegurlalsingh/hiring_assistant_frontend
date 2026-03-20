// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token')); // ← Load from localStorage
  const [loading, setLoading] = useState(true);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5050";

  axios.defaults.baseURL = `${BACKEND_URL}/api`;

  // Restore token on mount (page load/refresh)
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      // Optional: decode JWT to get user info (name, currentStep)
      try {
        const payload = JSON.parse(atob(storedToken.split('.')[1]));
        setUser({
          id: payload.id,
          name: payload.name || 'Candidate',
          email: payload.email,
          currentStep: payload.currentStep || 'info'
        });
        setToken(storedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      } catch (e) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
  const res = await axios.post('/user/login', { email, password });
  const { token: newToken, user: userData } = res.data;

  // Save to localStorage
  localStorage.setItem('token', newToken);

  setToken(newToken);
  setUser(userData);
  axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
};

// in AuthContext
const refreshUser = async (freshUserData = null) => {
  console.log('refreshUser started', { hasFreshData: !!freshUserData });

  if (freshUserData) {
    console.log('Using fresh data:', freshUserData);
    setUser(freshUserData);
    return;
  }

  if (!token) {
    console.log('No token — cannot refresh');
    return;
  }

  try {
    console.log('Fetching /user/me with token');
    const res = await axios.get('/user/me');
    console.log('/user/me success:', res.data);
    setUser(res.data.user || res.data);
  } catch (err) {
    console.error('/user/me failed:', {
      status: err.response?.status,
      message: err.response?.data?.message || err.message,
    });

    if (err.response?.status === 401) {
      console.log('401 detected → logging out');
      logout();
    }
  }
};

// Add to value


  const logout = () => {
  // 1. Delete from localStorage
  localStorage.removeItem('token');

  // 2. Clear state
  setToken(null);
  setUser(null);

  // 3. Remove from axios headers
  delete axios.defaults.headers.common['Authorization'];

  // Optional: redirect to login
  window.location.href = '/login'; // or use navigate('/login')
};

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};
