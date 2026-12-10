import api from './api';

export const adminService = {
  login: async (credentials) => {
    const { data } = await api.post('/admin/login', credentials);
    return data;
  },
  getStats: async () => {
    const { data } = await api.get('/admin/stats');
    return data;
  },
  getOrganizations: async (params = {}) => {
    const { data } = await api.get('/admin/organizations', { params });
    return data;
  },
  updateOrganizationStatus: async (id, status) => {
    const { data } = await api.patch(`/admin/organizations/${id}/status`, { status });
    return data;
  },
  getEvents: async (params = {}) => {
    const { data } = await api.get('/admin/events', { params });
    return data;
  },
  removeEvent: async (id) => {
    const { data } = await api.delete(`/admin/events/${id}`);
    return data;
  },
};
