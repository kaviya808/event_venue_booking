import api from './api';

export const venueService = {
    getAll: async (params = {}) => {
        const response = await api.get('/venues', { params });
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/venues/${id}`);
        return response.data;
    },

    create: async (venueData) => {
        const response = await api.post('/venues', venueData);
        return response.data;
    },

    update: async (id, venueData) => {
        const response = await api.put(`/venues/${id}`, venueData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/venues/${id}`);
        return response.data;
    },
};

export default venueService;
