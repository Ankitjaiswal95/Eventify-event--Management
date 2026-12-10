import api from './api';

export const publicService = {
  listEvents: async (params = {}) => {
    const { data } = await api.get('/public/events', { params });
    return data;
  },
  getEventBySlug: async (slug) => {
    const { data } = await api.get(`/public/events/${slug}`);
    return data;
  },
  registerForEvent: async (slug, payload) => {
    const { data } = await api.post(`/public/events/${slug}/register`, payload);
    return data;
  },
  getConfirmation: async (registrationId) => {
    const { data } = await api.get(`/public/registrations/${registrationId}`);
    return data;
  },
};
