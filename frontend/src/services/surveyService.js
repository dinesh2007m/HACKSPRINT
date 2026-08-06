import { apiClient } from '../lib/axios';
import { handleApiError } from './apiHelpers';

export const surveyService = {
  /**
   * Fetch Surveys Repository with Search & Filters from FastAPI Backend
   */
  getSurveys: async ({ search = '', status = 'ALL', category = 'ALL', department = 'ALL' } = {}) => {
    try {
      const response = await apiClient.get('/surveys', {
        params: { search, status, category, department },
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Fetch Single Survey By ID
   */
  getSurveyById: async (id) => {
    try {
      const response = await apiClient.get(`/surveys/${id}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Fetch Single Survey By Public Access Code
   */
  getSurveyByCode: async (code) => {
    try {
      const response = await apiClient.get(`/surveys/code/${code}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Create New Survey Record on Backend
   */
  createSurvey: async (surveyData) => {
    try {
      const response = await apiClient.post('/surveys', surveyData);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Update Existing Survey Record
   */
  updateSurvey: async (id, updatedFields) => {
    try {
      const response = await apiClient.put(`/surveys/${id}`, updatedFields);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Delete Survey Record
   */
  deleteSurvey: async (id) => {
    try {
      const response = await apiClient.delete(`/surveys/${id}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Duplicate Survey Record
   */
  duplicateSurvey: async (id) => {
    try {
      const response = await apiClient.post(`/surveys/${id}/duplicate`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Status Actions: Publish, Close, Archive
   */
  publishSurvey: async (id) => {
    try {
      const response = await apiClient.post(`/surveys/${id}/publish`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  closeSurvey: async (id) => {
    try {
      const response = await apiClient.post(`/surveys/${id}/close`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  archiveSurvey: async (id) => {
    try {
      const response = await apiClient.post(`/surveys/${id}/archive`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Submit Citizen Response to Backend
   */
  submitSurvey: async (surveyId, answers, languageUsed = 'en') => {
    try {
      const response = await apiClient.post(`/surveys/${surveyId}/responses`, {
        answers,
        language_used: languageUsed,
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
