/**
 * AgroTrack – Main App Component
 * Handles routing between Login and Dashboard
 */

import React, { useState, useEffect, useCallback } from 'react';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import Toast from './components/Toast';

function App() {
  const [user, setUser] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Restore session from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('agrotrack_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('agrotrack_user');
      }
    }
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('agrotrack_token', token);
    localStorage.setItem('agrotrack_user', JSON.stringify(userData));
    setUser(userData);
    showToast(`Welcome back, ${userData.username}! 🌱`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('agrotrack_token');
    localStorage.removeItem('agrotrack_user');
    setUser(null);
    showToast('Logged out successfully', 'info');
  };

  return (
    <div className="app-container">
      {!user ? (
        <LoginPage onLogin={handleLogin} showToast={showToast} />
      ) : (
        <Dashboard user={user} onLogout={handleLogout} showToast={showToast} />
      )}

      {/* Global Toast Notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <Toast key={toast.id} message={toast.message} type={toast.type} />
        ))}
      </div>
    </div>
  );
}

export default App;
