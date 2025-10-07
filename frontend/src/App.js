import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Components
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Modules from './pages/Modules';
import SimulationPhishing from './pages/simulations/PhishingDrill';
import SimulationMFA from './pages/simulations/MFAGauntlet';
import SimulationVishing from './pages/simulations/VishingScenarios';
import SimulationSmishing from './pages/simulations/SmishingDetection';
import SimulationPharming from './pages/simulations/PharmingQuiz';
import SimulationBEC from './pages/simulations/BECAwareness';
import ThreatOfWeek from './pages/ThreatOfWeek';
import { Toaster } from './components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
export const AuthContext = React.createContext();

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token and get user profile
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(`${API}/user/profile`);
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-cyan-400 text-lg font-medium">Loading Digital Shield Academy...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, API }}>
      <div className="App min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <BrowserRouter>
          <Navbar />
          <main className="pt-16">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
              <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/modules" element={
                <ProtectedRoute>
                  <Modules />
                </ProtectedRoute>
              } />
              <Route path="/simulation/phishing-drill" element={
                <ProtectedRoute>
                  <SimulationPhishing />
                </ProtectedRoute>
              } />
              <Route path="/simulation/mfa-gauntlet" element={
                <ProtectedRoute>
                  <SimulationMFA />
                </ProtectedRoute>
              } />
              <Route path="/simulation/vishing-scenarios" element={
                <ProtectedRoute>
                  <SimulationVishing />
                </ProtectedRoute>
              } />
              <Route path="/simulation/smishing-detection" element={
                <ProtectedRoute>
                  <SimulationSmishing />
                </ProtectedRoute>
              } />
              <Route path="/simulation/pharming-quiz" element={
                <ProtectedRoute>
                  <SimulationPharming />
                </ProtectedRoute>
              } />
              <Route path="/simulation/bec-awareness" element={
                <ProtectedRoute>
                  <SimulationBEC />
                </ProtectedRoute>
              } />
              <Route path="/threat-of-week" element={
                <ProtectedRoute>
                  <ThreatOfWeek />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
          <Toaster />
        </BrowserRouter>
      </div>
    </AuthContext.Provider>
  );
}

export default App;