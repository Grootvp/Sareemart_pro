import api from '../api';

export const getWishlist = async () => {
    const response = await api.get('/wishlist');
    return response.data;
};

export const addToWishlist = async (productId: string) => {
    const response = await api.post(`/wishlist/${productId}`);
    return response.data;
};

export const removeFromWishlist = async (productId: string) => {
    const response = await api.delete(`/wishlist/${productId}`);
    return response.data;
};

export const moveToCart = async (productId: string) => {
    const response = await api.post(`/wishlist/move-to-cart/${productId}`);
    return response.data;
};

export const clearWishlist = async () => {
    const response = await api.delete('/wishlist');
    return response.data;
};
