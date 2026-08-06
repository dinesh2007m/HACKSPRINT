import { apiClient } from '../lib/axios';
import { handleApiError } from './apiHelpers';

export const reportService = {
  /**
   * Export executive report in PDF, DOCX, CSV, or Excel from FastAPI backend
   */
  generateReport: async (surveyId, format = 'pdf') => {
    const formatUpper = format.toUpperCase();
    try {
      const response = await apiClient.post(
        `/surveys/${surveyId}/report`,
        { format: format.toLowerCase() },
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Executive_Report_${surveyId}_${new Date().toISOString().slice(0, 10)}.${format.toLowerCase()}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      return { success: true, message: `Report exported successfully as ${formatUpper}` };
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Get report history log from FastAPI backend
   */
  getReportHistory: async () => {
    try {
      const response = await apiClient.get('/reports/history');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};
