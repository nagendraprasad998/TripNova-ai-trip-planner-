import axios from 'axios';
import { auth, isMockFirebase } from './firebase';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://tripnova-ai-trip-planner.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatic JWT header injection interceptor
api.interceptors.request.use(
  async (config) => {
    let token = '';

    if (isMockFirebase) {
      token = 'mock-token-abc-123';
      // Sync mock user parameters with backend custom headers
      if (typeof window !== 'undefined') {
        const savedMockUser = sessionStorage.getItem('mockUser');
        if (savedMockUser) {
          const u = JSON.parse(savedMockUser);
          config.headers['x-mock-uid'] = u.uid;
          config.headers['x-mock-email'] = u.email;
          config.headers['x-mock-name'] = u.displayName;
          config.headers['x-mock-photo'] = u.photoURL;
        }
      }
    } else {
      try {
        if (auth && auth.currentUser) {
          token = await auth.currentUser.getIdToken();
        }
      } catch (err) {
        console.error('[API Interceptor] Failed to obtain auth ID token:', err);
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
