/**
 * SensorsPanel – Display and input soil moisture + temperature readings
 */

import React, { useState, useEffect, useCallback } from 'react';
import { sensorClient, notificationClient } from '../api';

const EMPTY_FORM = {
  crop_name: '',
  field_location: '',
  soil_moisture: '',
  temperature: '',
  humidity: '',
};

function SensorsPanel({ showToast, compact = false, onRefreshStats }) {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchReadings = useCallback(async () => {
    try {
      const res = await sensorClient.get('/api/sensors');
      setReadings(res.data.readings);
    } catch {
      showToast('Failed to load sensor readings', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchReadings(); }, [fetchReadings]);

  /** Submit a manual reading and auto-check for alerts */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const moisture = parseFloat(form.soil_moisture);
    const temp = parseFloat(form.temperature);

    if (isNaN(moisture) || moisture < 0 || moisture > 100) {
      showToast('Moisture must be between 0 and 100', 'error');
      return;
    }
    if (isNaN(temp) || temp < -20 || temp > 60) {
      showToast('Temperature must be between -20 and 60°C', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        crop_name: form.crop_name || 'Unknown',
        field_location: form.field_location || 'Unknown',
        soil_moisture: moisture,
        temperature: temp,
        humidity: form.humidity ? parseFloat(form.humidity) : null,
      };

      await sensorClient.post('/api/sensors', payload);

      // Trigger alert check in notification service
      try {
        const alertRes = await notificationClient.post('/api/notifications/check', payload);
        if (alertRes.data.alerts_triggered > 0) {
          showToast(`⚠️ ${alertRes.data.alerts_triggered} alert(s) triggered!`, 'warning');
        }
      } catch {
        /* notification service error is non-fatal */
      }

      showToast('Sensor reading saved ✅', 'success');
      setShowModal(false);
      setForm(EMPTY_FORM);
      fetchReadings();
      onRefreshStats?.();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to save reading', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  /** Generate random simulated data */
  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await sensorClient.post('/api/sensors/generate', { count: 5 });

      // Check new readings for alerts
      for (const reading of res.data.readings) {
        try {
          await notificationClient.post('/api/notifications/check', {
            soil_moisture: reading.soil_moisture,
            temperature: reading.temperature,
            field_location: reading.field_location,
            crop_name: reading.crop_name,
          });
        } catch { /* ignore */ }
      }

      showToast(`Generated ${res.data.readings.length} simulated readings 📡`, 'success');
      fetchReadings();
      onRefreshStats?.();
    } catch (err) {
      showToast('Failed to generate readings', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const getMoistureStatus = (m) => {
    if (m < 20) return { color: 'var(--color-red)', label: 'Critical' };
    if (m < 30) return { color: 'var(--color-yellow)', label: 'Low' };
    if (m < 70) return { color: 'var(--color-green-bright)', label: 'Good' };
    return { color: 'var(--color-blue)', label: 'High' };
  };

  const displayReadings = compact ? readings.slice(0, 6) : readings;

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            📡 {compact ? 'Recent Sensor Readings' : `Sensor Readings (${readings.length})`}
          </div>
          <div className="flex gap-sm">
            <button
              id="btn-generate-sensors"
              className="btn btn-generate btn-sm"
              onClick={handleGenerate}
              disabled={generating}
            >
              {generating ? '⏳' : '🎲'} {generating ? 'Generating...' : 'Simulate Data'}
            </button>
            <button
              id="btn-add-sensor"
              className="btn btn-primary btn-sm"
              onClick={() => setShowModal(true)}
            >
              + Add Reading
            </button>
          </div>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <span>Loading sensor data...</span>
            </div>
          ) : displayReadings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📡</div>
              <p>No sensor readings yet. Add a reading or simulate data.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Crop</th>
                  <th>Moisture</th>
                  <th>Temperature</th>
                  {!compact && <th>Humidity</th>}
                  <th>Status</th>
                  {!compact && <th>Source</th>}
                  {!compact && <th>Time</th>}
                </tr>
              </thead>
              <tbody>
                {displayReadings.map((r) => {
                  const status = getMoistureStatus(r.soil_moisture);
                  return (
                    <tr key={r._id}>
                      <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        {r.field_location}
                      </td>
                      <td>{r.crop_name}</td>
                      <td>
                        <div className="sensor-gauge">
                          <div className="gauge-bar-wrapper">
                            <div
                              className="gauge-bar moisture"
                              style={{ width: `${r.soil_moisture}%` }}
                            ></div>
                          </div>
                          <span className="gauge-value" style={{ color: status.color }}>
                            {r.soil_moisture}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="sensor-gauge">
                          <div className="gauge-bar-wrapper">
                            <div
                              className="gauge-bar temp"
                              style={{ width: `${Math.min(r.temperature / 50 * 100, 100)}%` }}
                            ></div>
                          </div>
                          <span className="gauge-value">{r.temperature}°C</span>
                        </div>
                      </td>
                      {!compact && <td>{r.humidity !== null ? `${r.humidity}%` : '—'}</td>}
                      <td>
                        <span
                          className="badge"
                          style={{ background: `${status.color}22`, color: status.color }}
                        >
                          {status.label}
                        </span>
                      </td>
                      {!compact && (
                        <td>
                          {r.is_simulated
                            ? <span className="badge badge-blue">Simulated</span>
                            : <span className="badge badge-green">Manual</span>
                          }
                        </td>
                      )}
                      {!compact && (
                        <td style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                          {new Date(r.createdAt).toLocaleString('en-IN', { hour12: false, month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Add Reading Modal ──────────────────────────────────────── */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target.className === 'modal-overlay' && setShowModal(false)}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="card-title">📡 Add Sensor Reading</h3>
              <button className="btn-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="sensor-field">Field Location</label>
                    <input
                      id="sensor-field"
                      type="text"
                      placeholder="e.g. Field A"
                      value={form.field_location}
                      onChange={(e) => setForm({ ...form, field_location: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="sensor-crop">Crop Name</label>
                    <input
                      id="sensor-crop"
                      type="text"
                      placeholder="e.g. Wheat"
                      value={form.crop_name}
                      onChange={(e) => setForm({ ...form, crop_name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="sensor-moisture">Soil Moisture (%) *</label>
                    <input
                      id="sensor-moisture"
                      type="number"
                      placeholder="0–100"
                      min="0"
                      max="100"
                      value={form.soil_moisture}
                      onChange={(e) => setForm({ ...form, soil_moisture: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="sensor-temp">Temperature (°C) *</label>
                    <input
                      id="sensor-temp"
                      type="number"
                      placeholder="-20 to 60"
                      min="-20"
                      max="60"
                      step="0.1"
                      value={form.temperature}
                      onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="sensor-humidity">Humidity (%) – optional</label>
                    <input
                      id="sensor-humidity"
                      type="number"
                      placeholder="0–100"
                      min="0"
                      max="100"
                      value={form.humidity}
                      onChange={(e) => setForm({ ...form, humidity: e.target.value })}
                    />
                  </div>
                </div>
                <div className="alert-item warning" style={{ marginTop: '0.5rem' }}>
                  <span className="alert-icon">ℹ️</span>
                  <span className="alert-message">
                    Moisture below 30% will automatically trigger an alert in the notification service.
                  </span>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button id="btn-sensor-submit" type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? '⏳ Saving...' : '💾 Save Reading'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default SensorsPanel;
