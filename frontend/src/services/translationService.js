import { apiClient } from '../lib/axios';
import { handleApiError } from './apiHelpers';

export const translationService = {
  /**
   * Translate text string via FastAPI backend `/translate`
   */
  translateText: async (text, targetLang = 'en') => {
    if (!text || targetLang === 'en') return { translatedText: text, isFallback: false };

    try {
      const response = await apiClient.post('/translate', {
        text,
        target_language: targetLang,
      });
      return { translatedText: response.data.translated_text || text, isFallback: false };
    } catch (e) {
      return { translatedText: text, isFallback: true };
    }
  },

  /**
   * Translate survey structure via FastAPI backend `POST /surveys/{id}/translate`
   */
  translateSurvey: async (survey, targetLang = 'en') => {
    if (!survey || !survey.id || survey.id === 'undefined' || targetLang === 'en') return { ...survey, isTranslated: false };

    try {
      const response = await apiClient.post(`/surveys/${survey.id}/translate`, {
        target_language: targetLang,
      });
      return {
        ...response.data,
        activeLanguage: targetLang,
        isTranslated: true,
      };
    } catch (error) {
      return {
        ...survey,
        activeLanguage: targetLang,
        isTranslated: false,
      };
    }
  },
};
