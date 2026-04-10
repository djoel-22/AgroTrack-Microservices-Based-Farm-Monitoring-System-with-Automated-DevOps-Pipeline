/**
 * AlertsPanel – Display and manage system notifications/alerts
 */

import React, { useState, useEffect, useCallback } from 'react';
import { notificationClient } from '../api';

const SEVERITY_CONFIG = {
  critical: { icon: '🚨', className: 'critical', label: 'Critical', badgeClass: 'badge-red' },
  warning:  { icon: '⚠️',  className: 'warning',  label: 'Warning',  badgeClass: 'badge-yellow' },
  info:     { icon: 'ℹ️',  className: 'info',     label: 'Info',     badgeClass: 'badge-blue' },
};

function AlertsPanel({ showToast, compact = false, onRefreshStats }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showResolved, setShowResolved] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationClient.get(
        `/api/notifications?limit=50${showResolved ? '' : '&resolved=false'}`
      );
      setNotifications(res.data.notifications);
    } catch {
      showToast('Failed to load notifications', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast, showResolved]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const handleResolve = async (id) => {
    try {
      await notificationClient.patch(`/api/notifications/${id}/resolve`);
      showToast('Alert resolved ✅', 'success');
      fetchNotifications();
      onRefreshStats?.();
    } catch {
      showToast('Failed to resolve alert', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationClient.delete(`/api/notifications/${id}`);
      showToast('Notification deleted', 'warning');
      fetchNotifications();
    } catch {
      showToast('Failed to delete notification', 'error');
    }
  };

  const displayNotifs = compact ? notifications.slice(0, 5) : notifications;
  const unresolved = notifications.filter((n) => !n.resolved).length;

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          🔔 {compact ? 'Recent Alerts' : 'Alerts & Notifications'}
          {unresolved > 0 && (
            <span className="badge badge-red" style={{ marginLeft: '0.5rem' }}>
              {unresolved} active
            </span>
          )}
        </div>
        {!compact && (
          <button
            id="btn-toggle-resolved"
            className="btn btn-outline btn-sm"
            onClick={() => setShowResolved(!showResolved)}
          >
            {showResolved ? '👁 Hide Resolved' : '👁 Show Resolved'}
          </button>
        )}
      </div>

      <div className="card-body" style={{ padding: '1rem 1.5rem' }}>
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <span>Loading alerts...</span>
          </div>
        ) : displayNotifs.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <div className="empty-icon">✅</div>
            <p>
              {showResolved
                ? 'No notifications found.'
                : 'No active alerts. All systems normal!'}
            </p>
          </div>
        ) : (
          displayNotifs.map((n) => {
            const cfg = SEVERITY_CONFIG[n.severity] || SEVERITY_CONFIG.info;
            return (
              <div key={n._id} className={`alert-item ${n.resolved ? 'resolved' : cfg.className}`}>
                <span className="alert-icon">{cfg.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="alert-message">{n.message}</div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className={`badge ${cfg.badgeClass}`}>{cfg.label}</span>
                    {n.resolved && <span className="badge badge-gray">Resolved</span>}
                    <span style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)' }}>
                      {new Date(n.createdAt).toLocaleString('en-IN', {
                        month: 'short', day: 'numeric',
                        hour: '2-digit', minute: '2-digit', hour12: false
                      })}
                    </span>
                  </div>
                </div>
                {!compact && !n.resolved && (
                  <div className="flex gap-sm" style={{ flexShrink: 0 }}>
                    <button
                      id={`btn-resolve-${n._id}`}
                      className="btn btn-outline btn-sm"
                      onClick={() => handleResolve(n._id)}
                    >
                      ✓ Resolve
                    </button>
                    <button
                      id={`btn-delete-notif-${n._id}`}
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(n._id)}
                    >
                      🗑
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}

        {compact && notifications.length > 5 && (
          <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
            +{notifications.length - 5} more alerts...
          </p>
        )}
      </div>
    </div>
  );
}

export default AlertsPanel;
