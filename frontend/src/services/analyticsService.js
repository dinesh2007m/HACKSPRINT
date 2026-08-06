import { apiClient } from '../lib/axios';
import { handleApiError } from './apiHelpers';

export const analyticsService = {
  /**
   * Get overall Executive Dashboard KPIs & Aggregates from FastAPI backend
   */
  getExecutiveKpis: async (filters = {}) => {
    try {
      const department = filters.department || 'ALL';
      const response = await apiClient.get('/dashboard/kpis', { params: { department } });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Get Chart datasets for Analytics Dashboard
   */
  getAnalyticsCharts: async (filters = {}) => {
    try {
      const response = await apiClient.get('/analytics/charts', { params: filters });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Get Analytical Insights Panel Data
   */
  getAiInsights: async () => {
    try {
      const response = await apiClient.get('/analytics/insights');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Get Citizen Demographic & Participation Insights
   */
  getCitizenInsights: async () => {
    try {
      const response = await apiClient.get('/analytics/citizen-demographics');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Get Responses for Response Explorer Table
   */
  getResponsesExplorer: async (params = {}) => {
    try {
      const response = await apiClient.get('/analytics/responses', { params });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
