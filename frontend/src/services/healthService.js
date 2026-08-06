import { apiClient } from '../lib/axios';

export const healthService = {
  checkHealth: async () => {
    try {
      const response = await apiClient.get('/health');
      return response.data;
    } catch (error) {
      return { status: 'offline', timestamp: new Date().toISOString() };
    }
  },
};
