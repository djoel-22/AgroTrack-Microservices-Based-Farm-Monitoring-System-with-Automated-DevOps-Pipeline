/**
 * Dashboard – Main application view after login
 * Contains Navbar + tab panels for Crops, Sensors, and Alerts
 */

import React, { useState, useEffect, useCallback } from 'react';
import { cropClient, sensorClient, notificationClient } from '../api';
import CropsPanel from './CropsPanel';
import SensorsPanel from './SensorsPanel';
import AlertsPanel from './AlertsPanel';

function Dashboard({ user, onLogout, showToast }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    crops: 0,
    latestMoisture: null,
    latestTemp: null,
    unresolvedAlerts: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const [cropsRes, sensorsRes, alertsRes] = await Promise.allSettled([
        cropClient.get('/api/crops'),
        sensorClient.get('/api/sensors/latest'),
        notificationClient.get('/api/notifications?resolved=false&limit=5'),
      ]);

      const crops = cropsRes.status === 'fulfilled' ? cropsRes.value.data.count : 0;
      const latestReadings = sensorsRes.status === 'fulfilled' ? sensorsRes.value.data.readings : [];
      const unresolved = alertsRes.status === 'fulfilled' ? alertsRes.value.data.unresolved : 0;

      setStats({
        crops,
        latestMoisture: latestReadings[0]?.soil_moisture ?? null,
        latestTemp: latestReadings[0]?.temperature ?? null,
        unresolvedAlerts: unresolved,
      });
    } catch {
      /* ignore stats errors */
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [fetchStats]);

  const tabs = [
    { id: 'overview', label: '📊 Overview', shortLabel: 'Overview' },
    { id: 'crops', label: '🌱 Crops', shortLabel: 'Crops' },
    { id: 'sensors', label: '📡 Sensors', shortLabel: 'Sensors' },
    { id: 'alerts', label: '🔔 Alerts', shortLabel: 'Alerts' },
  ];

  return (
    <>
      {/* ─── Navbar ──────────────────────────────────────────────────── */}
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="logo-icon">🌾</span>
          <div className="logo-text">
            AgroTrack
            <span>Farm Monitoring System</span>
          </div>
        </div>

        <ul className="navbar-nav">
          {tabs.map((tab) => (
            <li key={tab.id}>
              <a
                href={`#${tab.id}`}
                className={activeTab === tab.id ? 'active' : ''}
                onClick={(e) => { e.preventDefault(); setActiveTab(tab.id); }}
                id={`nav-${tab.id}`}
              >
                {tab.label}
                {tab.id === 'alerts' && stats.unresolvedAlerts > 0 && (
                  <span className="badge badge-red" style={{ marginLeft: '0.35rem', padding: '0.1rem 0.45rem', fontSize: '0.7rem' }}>
                    {stats.unresolvedAlerts}
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="navbar-actions">
          <div className="user-badge">
            <div className="user-avatar">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <span>{user.username}</span>
          </div>
          <button id="btn-logout" className="btn btn-outline btn-sm" onClick={onLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* ─── Main Content ────────────────────────────────────────────── */}
      <main className="main-content">

        {/* ── Overview Tab ─────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <>
            <div className="page-header">
              <h1 className="page-title">Farm Dashboard</h1>
              <p className="page-subtitle">
                Real-time monitoring across all your fields · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🌱</div>
                <div className="stat-content">
                  <div className="stat-value">{loadingStats ? '–' : stats.crops}</div>
                  <div className="stat-label">Active Crops</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">💧</div>
                <div className="stat-content">
                  <div className="stat-value" style={{ color: stats.latestMoisture < 30 ? 'var(--color-red)' : 'var(--color-green-bright)' }}>
                    {loadingStats ? '–' : stats.latestMoisture !== null ? `${stats.latestMoisture}%` : 'N/A'}
                  </div>
                  <div className="stat-label">Soil Moisture</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon info">🌡️</div>
                <div className="stat-content">
                  <div className="stat-value">
                    {loadingStats ? '–' : stats.latestTemp !== null ? `${stats.latestTemp}°C` : 'N/A'}
                  </div>
                  <div className="stat-label">Temperature</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon danger">🔔</div>
                <div className="stat-content">
                  <div className="stat-value" style={{ color: stats.unresolvedAlerts > 0 ? 'var(--color-red)' : 'inherit' }}>
                    {loadingStats ? '–' : stats.unresolvedAlerts}
                  </div>
                  <div className="stat-label">Active Alerts</div>
                </div>
              </div>
            </div>

            {/* Quick access panels */}
            <div className="dashboard-grid">
              <div>
                <CropsPanel showToast={showToast} compact onRefreshStats={fetchStats} />
              </div>
              <div>
                <AlertsPanel showToast={showToast} compact onRefreshStats={fetchStats} />
              </div>
              <div className="full-width">
                <SensorsPanel showToast={showToast} compact onRefreshStats={fetchStats} />
              </div>
            </div>
          </>
        )}

        {/* ── Crops Tab ─────────────────────────────────────────── */}
        {activeTab === 'crops' && (
          <>
            <div className="page-header">
              <h1 className="page-title">🌱 Crop Management</h1>
              <p className="page-subtitle">Add, edit, and track your farm crops</p>
            </div>
            <CropsPanel showToast={showToast} onRefreshStats={fetchStats} />
          </>
        )}

        {/* ── Sensors Tab ───────────────────────────────────────── */}
        {activeTab === 'sensors' && (
          <>
            <div className="page-header">
              <h1 className="page-title">📡 Sensor Readings</h1>
              <p className="page-subtitle">Soil moisture, temperature and environmental data</p>
            </div>
            <SensorsPanel showToast={showToast} onRefreshStats={fetchStats} />
          </>
        )}

        {/* ── Alerts Tab ────────────────────────────────────────── */}
        {activeTab === 'alerts' && (
          <>
            <div className="page-header">
              <h1 className="page-title">🔔 Alerts &amp; Notifications</h1>
              <p className="page-subtitle">System alerts triggered by sensor threshold breaches</p>
            </div>
            <AlertsPanel showToast={showToast} onRefreshStats={fetchStats} />
          </>
        )}
      </main>
    </>
  );
}

export default Dashboard;
