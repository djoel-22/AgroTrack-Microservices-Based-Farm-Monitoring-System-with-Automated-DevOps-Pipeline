/**
 * Toast Notification Component
 */

import React from 'react';

const ICONS = {
  success: '✅',
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️',
};

function Toast({ message, type = 'info' }) {
  return (
    <div className={`toast ${type}`} role="alert">
      <span>{ICONS[type] || 'ℹ️'}</span>
      <span>{message}</span>
    </div>
  );
}

export default Toast;
