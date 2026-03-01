import api from '../api';

export const getProducts = async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data;
};

export const searchProducts = async (query: string) => {
    const response = await api.get('/products', {
        params: {
            search: query,
            limit: 6, // Limit suggestions
            status: 'active'
        }
    });
    return response.data;
};

export const getFeaturedProducts = async () => {
    const response = await api.get('/products/featured/list');
    return response.data;
};

export const getTrendingProducts = async () => {
    const response = await api.get('/products/trending/list');
    return response.data;
};

export const getNewArrivals = async () => {
    const response = await api.get('/products/new-arrivals/list');
    return response.data;
};


export const createProduct = async (data: FormData) => {
    const response = await api.post('/products', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

export const updateProduct = async (id: string, data: any) => {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
};

export const deleteProduct = async (id: string) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
};

export const getProductBySlug = async (slug: string) => {
    const response = await api.get(`/products/${slug}`);
    return response.data;
};

export const getSellerProductById = async (id: string) => {
    const response = await api.get(`/seller/products/${id}`);
    return response.data;
};
