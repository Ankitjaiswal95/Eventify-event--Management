import api from './api';

export const eventService = {
  createEvent: async (formData) => {
    const { data } = await api.post('/events', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  getEvents: async (params = {}) => {
    const { data } = await api.get('/events', { params });
    return data;
  },
  getEventById: async (id) => {
    const { data } = await api.get(`/events/${id}`);
    return data;
  },
  updateEvent: async (id, formData) => {
    const { data } = await api.put(`/events/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  deleteEvent: async (id) => {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },
  togglePublish: async (id, status) => {
    const { data } = await api.patch(`/events/${id}/publish`, { status });
    return data;
  },
  closeOrCancel: async (id, status = 'Closed') => {
    const { data } = await api.patch(`/events/${id}/close`, { status });
    return data;
  },
  updateLandingPage: async (id, payload) => {
    const { data } = await api.put(`/events/${id}/landing-page`, payload);
    return data;
  },
  updateRegistrationForm: async (id, payload) => {
    const { data } = await api.put(`/events/${id}/registration-form`, payload);
    return data;
  },
  updateTickets: async (id, payload) => {
    const { data } = await api.put(`/events/${id}/tickets`, payload);
    return data;
  },
  getRegistrations: async (id, params = {}) => {
    const { data } = await api.get(`/events/${id}/registrations`, { params });
    return data;
  },
  getRegistrationDetail: async (id, registrationId) => {
    const { data } = await api.get(`/events/${id}/registrations/${registrationId}`);
    return data;
  },
  exportRegistrationsCsv: async (id, params = {}) => {
    const response = await api.get(`/events/${id}/registrations/export`, {
      params,
      responseType: 'blob',
    });
    return response;
  },
};
