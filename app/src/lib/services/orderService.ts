import api from '../api';

export const getOrders = async (params = {}) => {
    const response = await api.get('/orders', { params });
    return response.data;
};

export const getOrderById = async (id: string) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
};

export const createOrder = async (orderData: any) => {
    const response = await api.post('/orders', orderData);
    return response.data;
};

export const cancelOrder = async (id: string, reason: string) => {
    const response = await api.post(`/orders/${id}/cancel`, { reason });
    return response.data;
};


export const updateOrderStatus = async (id: string, status: string) => {
    // The route is PUT /:id/status but the controller might expect { status: string }
    // Checking route: router.put('/:id/status', ... orderController.updateStatus);
    const response = await api.put(`/orders/${id}/status`, { status });
    return response.data;
};

export const trackOrder = async (id: string) => {
    const response = await api.get(`/orders/${id}/track`);
    return response.data;
};

