import api from '../api';

export const getAddresses = async () => {
    const response = await api.get('/users/addresses');
    return response.data;
};

export const addAddress = async (addressData: any) => {
    const response = await api.post('/users/addresses', addressData);
    return response.data;
};

export const updateAddress = async (id: string, addressData: any) => {
    const response = await api.put(`/users/addresses/${id}`, addressData);
    return response.data;
};

export const deleteAddress = async (id: string) => {
    const response = await api.delete(`/users/addresses/${id}`);
    return response.data;
};

export const getDashboardStats = async () => {
    const response = await api.get('/users/dashboard');
    return response.data;
};

export const getFollowedShops = async () => {
    const response = await api.get('/users/followed-shops');
    return response.data;
};

export const followShop = async (shopId: string) => {
    const response = await api.post(`/users/follow/${shopId}`);
    return response.data;
};

export const unfollowShop = async (shopId: string) => {
    const response = await api.delete(`/users/follow/${shopId}`);
    return response.data;
};
