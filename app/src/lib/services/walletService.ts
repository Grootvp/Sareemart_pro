import api from '../api';

export const getWallet = async () => {
    const response = await api.get('/wallet');
    return response.data;
};

export const addFunds = async (amount: number) => {
    const response = await api.post('/wallet/add-funds', { amount });
    return response.data;
};

export const getTransactions = async (params = {}) => {
    const response = await api.get('/wallet/transactions', { params });
    return response.data;
};
