import api from './api';

export const dashboardService = {
  getStats: async () => {
    const { data } = await api.get('/dashboard/stats');
    return data;
  },
  getRecentRegistrations: async (params = {}) => {
    const { data } = await api.get('/dashboard/recent-registrations', { params });
    return data;
  },
};
