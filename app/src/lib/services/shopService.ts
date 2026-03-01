import api from '../api';

export const getShops = async (params = {}) => {
    const response = await api.get('/shops', { params });
    return response.data;
};

export const getMyShop = async () => {
    const response = await api.get('/shops/my-shop');
    return response.data;
};

export const getFeaturedShops = async () => {
    const response = await api.get('/shops/featured/list');
    return response.data;
};

export const getTopRatedShops = async () => {
    const response = await api.get('/shops/top-rated/list');
    return response.data;
};

export const getShopBySlug = async (slug: string) => {
    const response = await api.get(`/shops/${slug}`);
    return response.data;
};

export const getShopProducts = async (slug: string, params = {}) => {
    const response = await api.get(`/shops/${slug}/products`, { params });
    return response.data;
};


export const getShopDashboard = async (id: string) => {
    const response = await api.get(`/shops/${id}/dashboard`);
    return response.data;
};

export const getShopOrders = async (id: string, params = {}) => {
    const response = await api.get(`/shops/${id}/orders`, { params });
    return response.data;
};

