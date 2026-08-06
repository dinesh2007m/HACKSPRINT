import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../services/analyticsService';

export const useExecutiveKpis = (filters = {}) => {
  return useQuery({
    queryKey: ['executive-kpis', filters],
    queryFn: () => analyticsService.getExecutiveKpis(filters),
    staleTime: 1000 * 60 * 5, // 5 mins cache
  });
};

export const useAnalyticsCharts = (filters = {}) => {
  return useQuery({
    queryKey: ['analytics-charts', filters],
    queryFn: () => analyticsService.getAnalyticsCharts(filters),
    staleTime: 1000 * 60 * 5,
  });
};

export const useAiInsights = () => {
  return useQuery({
    queryKey: ['ai-insights'],
    queryFn: () => analyticsService.getAiInsights(),
    staleTime: 1000 * 60 * 10,
  });
};

export const useCitizenInsights = () => {
  return useQuery({
    queryKey: ['citizen-insights'],
    queryFn: () => analyticsService.getCitizenInsights(),
    staleTime: 1000 * 60 * 10,
  });
};

export const useResponsesExplorer = (params = {}) => {
  return useQuery({
    queryKey: ['responses-explorer', params],
    queryFn: () => analyticsService.getResponsesExplorer(params),
    staleTime: 1000 * 60 * 2,
  });
};
