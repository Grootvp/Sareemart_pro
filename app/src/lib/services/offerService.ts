import api from '../api';

export const getOffers = async (params = {}) => {
    const response = await api.get('/offers', { params });
    return response.data;
};


export const getOfferByCode = async (code: string) => {
    const response = await api.get(`/offers/code/${code}`);
    return response.data;
};

export const createOffer = async (data: any) => {
    const response = await api.post('/offers', data);
    return response.data;
};

export const updateOffer = async (id: string, data: any) => {
    const response = await api.put(`/offers/${id}`, data);
    return response.data;
};

export const deleteOffer = async (id: string) => {
    const response = await api.delete(`/offers/${id}`);
    return response.data;
};

