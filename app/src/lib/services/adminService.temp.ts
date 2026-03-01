
export const getAdminProducts = async (params = {}) => {
    const response = await api.get('/admin/products', { params });
    return response.data;
};

export const getAdminProduct = async (id: string) => {
    const response = await api.get(`/admin/products/${id}`);
    return response.data;
};

export const updateAdminProduct = async (id: string, data: any) => {
    const response = await api.put(`/admin/products/${id}`, data);
    return response.data;
};

export const deleteAdminProduct = async (id: string) => {
    const response = await api.delete(`/admin/products/${id}`);
    return response.data;
};

export const getAdminOrders = async (params = {}) => {
    const response = await api.get('/admin/orders', { params });
    return response.data;
};

export const getAdminOrder = async (id: string) => {
    const response = await api.get(`/admin/orders/${id}`);
    return response.data;
};

export const updateAdminOrder = async (id: string, data: any) => {
    const response = await api.put(`/admin/orders/${id}`, data);
    return response.data;
};
