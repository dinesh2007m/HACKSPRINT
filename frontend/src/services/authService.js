import { apiClient } from '../lib/axios';
import { supabase } from '../lib/supabase';
import { handleApiError, handleApiResponse } from './apiHelpers';

export const authService = {
  /**
   * Portal Authentication Login via FastAPI / Supabase backend API
   */
  login: async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const responseData = response?.data || {};
      const access_token = responseData?.access_token || responseData?.token;
      const userPayload = responseData?.user;

      if (!userPayload || !access_token) {
        throw new Error('Invalid authentication response from backend server.');
      }

      localStorage.setItem('auth_token', access_token);
      localStorage.setItem('auth_user', JSON.stringify(userPayload));

      return handleApiResponse({ user: userPayload, token: access_token }, 'Authentication successful');
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Logout current authenticated session
   */
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // Ignore network transport errors on session teardown
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      if (supabase?.auth) {
        supabase.auth.signOut().catch(() => {});
      }
    }
    return handleApiResponse(null, 'Logged out successfully');
  },

  /**
   * Fetch Current Authenticated User Profile from FastAPI backend
   */
  getCurrentUser: async () => {
    try {
      const response = await apiClient.get('/auth/me');
      const userPayload = response?.data?.user || response?.data;
      if (userPayload) {
        localStorage.setItem('auth_user', JSON.stringify(userPayload));
      }
      return handleApiResponse(userPayload);
    } catch (error) {
      const storedUser = localStorage.getItem('auth_user');
      if (storedUser) {
        try {
          return handleApiResponse(JSON.parse(storedUser));
        } catch (e) {
          // Stored session payload corrupt
        }
      }
      throw handleApiError(error);
    }
  },
};
