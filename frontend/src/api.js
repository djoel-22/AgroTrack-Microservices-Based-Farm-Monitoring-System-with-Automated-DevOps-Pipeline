/**
 * AgroTrack API configuration
 * Each microservice has its own base URL
 */

import axios from 'axios';

// Service base URLs – override with environment variables in production
const USER_SERVICE_URL = process.env.REACT_APP_USER_SERVICE_URL || 'http://localhost:3001';
const CROP_SERVICE_URL = process.env.REACT_APP_CROP_SERVICE_URL || 'http://localhost:3002';
const SENSOR_SERVICE_URL = process.env.REACT_APP_SENSOR_SERVICE_URL || 'http://localhost:3003';
const NOTIFICATION_SERVICE_URL = process.env.REACT_APP_NOTIFICATION_SERVICE_URL || 'http://localhost:3004';

// Create axios instances per service
const createClient = (baseURL) => {
  const client = axios.create({ baseURL, timeout: 10000 });

  // Attach JWT token to every request
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem('agrotrack_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  return client;
};

export const userClient = createClient(USER_SERVICE_URL);
export const cropClient = createClient(CROP_SERVICE_URL);
export const sensorClient = createClient(SENSOR_SERVICE_URL);
export const notificationClient = createClient(NOTIFICATION_SERVICE_URL);
