import api from '../api';


export const getLiveStreams = async (params = {}) => {
    const response = await api.get('/livestreams', { params });
    return response.data;
};

export const getLiveStreamById = async (id: string) => {
    const response = await api.get(`/livestreams/${id}`);
    return response.data;
};

export const joinStream = async (id: string) => {
    const response = await api.post(`/livestreams/${id}/join`);
    return response.data;
};

export const leaveStream = async (id: string) => {
    const response = await api.post(`/livestreams/${id}/leave`);
    return response.data;
};

export const sendLiveChatMessage = async (id: string, message: string) => {
    const response = await api.post(`/livestreams/${id}/chat`, { message });
    return response.data;
};

