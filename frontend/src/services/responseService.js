import { apiClient } from '../lib/axios';
import { handleApiError, handleApiResponse } from './apiHelpers';

export const responseService = {
  /**
   * Submit citizen survey response to FastAPI backend
   */
  submitResponse: async (surveyId, answers, languageUsed = 'en') => {
    try {
      const response = await apiClient.post(`/surveys/${surveyId}/responses`, {
        answers,
        language_used: languageUsed,
      });
      return handleApiResponse(response.data, 'Response submitted successfully');
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Autosave draft response to localStorage & backend
   */
  saveDraft: (surveyId, answers) => {
    try {
      const key = `survey_draft_${surveyId}`;
      localStorage.setItem(key, JSON.stringify({ answers, savedAt: new Date().toISOString() }));
      apiClient.post(`/surveys/${surveyId}/draft`, { answers }).catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  },

  /**
   * Resume saved draft response
   */
  loadDraft: (surveyId) => {
    try {
      const key = `survey_draft_${surveyId}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  /**
   * Clear draft response after submission
   */
  clearDraft: (surveyId) => {
    try {
      localStorage.removeItem(`survey_draft_${surveyId}`);
    } catch (e) {}
  },
};
