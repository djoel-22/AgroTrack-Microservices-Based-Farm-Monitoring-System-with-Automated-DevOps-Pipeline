/**
 * LoginPage – Authentication UI (Login + Register)
 */

import React, { useState } from 'react';
import { userClient } from '../api';

function LoginPage({ onLogin, showToast }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);

  // Login form state
  const [loginData, setLoginData] = useState({ email: '', password: '' });

  // Register form state
  const [regData, setRegData] = useState({ username: '', email: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await userClient.post('/api/auth/login', loginData);
      onLogin(res.data.user, res.data.token);
    } catch (err) {
      showToast(err.response?.data?.error || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (regData.password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await userClient.post('/api/auth/register', regData);
      onLogin(res.data.user, res.data.token);
      showToast('Account created successfully! 🎉', 'success');
    } catch (err) {
      showToast(err.response?.data?.error || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Background orbs for depth */}
      <div className="auth-bg-orb orb1"></div>
      <div className="auth-bg-orb orb2"></div>

      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <span className="logo-icon">🌾</span>
          <h1>AgroTrack</h1>
          <p>Farm Monitoring &amp; DevOps Platform</p>
        </div>

        {/* Tab switcher */}
        <div className="auth-tabs">
          <button
            id="tab-login"
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => setTab('login')}
          >
            Login
          </button>
          <button
            id="tab-register"
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => setTab('register')}
          >
            Register
          </button>
        </div>

        {/* Login Form */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} id="login-form">
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                placeholder="farmer@example.com"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                required
              />
            </div>
            <button
              id="btn-login-submit"
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? '⏳ Logging in...' : '🚀 Login to AgroTrack'}
            </button>
            <p className="mt-md" style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              Demo: register with any email &amp; password
            </p>
          </form>
        )}

        {/* Register Form */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} id="register-form">
            <div className="form-group">
              <label htmlFor="reg-username">Username</label>
              <input
                id="reg-username"
                type="text"
                placeholder="farmerjohn"
                value={regData.username}
                onChange={(e) => setRegData({ ...regData, username: e.target.value })}
                required
                minLength={3}
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                type="email"
                placeholder="farmer@example.com"
                value={regData.email}
                onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type="password"
                placeholder="min 6 characters"
                value={regData.password}
                onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                required
                minLength={6}
              />
            </div>
            <button
              id="btn-register-submit"
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? '⏳ Creating account...' : '🌱 Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
