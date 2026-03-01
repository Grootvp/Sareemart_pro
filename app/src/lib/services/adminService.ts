import api from '../api';

export const getAdminDashboardStats = async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
};

export const getAdminSalesChart = async (days = 30) => {
    const response = await api.get('/admin/sales-chart', { params: { days } });
    return response.data;
};

export const getAdminOrdersChart = async () => {
    const response = await api.get('/admin/orders-chart');
    return response.data;
};

export const getAllUsers = async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
};

export const createUser = async (data: any) => {
    const response = await api.post('/admin/users', data);
    return response.data;
};

export const getPendingShops = async (params = {}) => {
    const response = await api.get('/admin/shops/pending', { params });
    return response.data;
};

export const createShop = async (data: any) => {
    const response = await api.post('/admin/shops', data);
    return response.data;
};

export const verifyShop = async (id: string, data: { status: string; notes?: string }) => {
    const response = await api.put(`/admin/shops/${id}/verify`, data);
    return response.data;
};

export const getPendingProducts = async (params = {}) => {
    const response = await api.get('/admin/products/pending', { params });
    return response.data;
};


export const approveProduct = async (id: string, data: { status: string }) => {
    const response = await api.put(`/admin/products/${id}/approve`, data);
    return response.data;
};


export const updateUserStatus = async (id: string, data: { status: string }) => {
    const response = await api.put(`/admin/users/${id}/status`, data);
    return response.data;
};

export const deleteUser = async (id: string) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
};

export const getRecentOrders = async () => {
    const response = await api.get('/admin/orders/recent');
    return response.data;
};

export const getCategoryStats = async () => {
    const response = await api.get('/admin/analytics/categories');
    return response.data;
};

export const getVendorPerformance = async () => {
    const response = await api.get('/admin/analytics/vendors');
    return response.data;
};

export const getPaymentMethodStats = async () => {
    const response = await api.get('/admin/analytics/payment-methods');
    return response.data;
};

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

// Reports & Flags
export const getAdminFlags = async (params = {}) => {
    const response = await api.get('/admin/flags', { params });
    return response.data;
};

export const getAdminFlag = async (id: string) => {
    const response = await api.get(`/admin/flags/${id}`);
    return response.data;
};

export const updateAdminFlagStatus = async (id: string, data: any) => {
    const response = await api.put(`/admin/flags/${id}`, data);
    return response.data;
};

export const deleteAdminFlag = async (id: string) => {
    const response = await api.delete(`/admin/flags/${id}`);
    return response.data;
};

// Live Streams
export const getAdminStreams = async (params = {}) => {
    const response = await api.get('/livestreams', { params });
    return response.data;
};

export const createAdminStream = async (data: any) => {
    const response = await api.post('/livestreams', data);
    return response.data;
};

export const deleteAdminStream = async (id: string) => {
    const response = await api.delete(`/livestreams/${id}`);
    return response.data;
};

export const getLiveStream = async (id: string) => {
    const response = await api.get(`/livestreams/${id}`);
    return response.data;
};