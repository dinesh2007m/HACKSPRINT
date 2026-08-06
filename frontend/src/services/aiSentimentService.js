import { apiClient } from '../lib/axios';
import { handleApiError } from './apiHelpers';

export const aiSentimentService = {
  /**
   * Post free-text response for sentiment analysis on FastAPI backend
   */
  analyzeSentiment: async (textResponse, surveyId = 'SRV-DEFAULT') => {
    if (!textResponse || typeof textResponse !== 'string') {
      return { sentiment: 'neutral', score: 0.5, keywords: [], status: 'completed' };
    }

    try {
      const response = await apiClient.post(`/surveys/${surveyId}/sentiment`, {
        text: textResponse,
      });
      return {
        sentiment: response.data.sentiment || 'neutral',
        score: response.data.score || 0.5,
        keywords: response.data.keywords || [],
        status: response.data.status || 'completed',
        processedAt: new Date().toISOString(),
      };
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
