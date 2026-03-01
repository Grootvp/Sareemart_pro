import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
    (config) => {
        try {
            const authStorage = localStorage.getItem('auth-storage');
            if (authStorage) {
                const { state } = JSON.parse(authStorage);
                if (state && state.token) {
                    config.headers.Authorization = `Bearer ${state.token}`;
                }
            }
        } catch (error) {
            console.error('Error parsing auth-storage:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor to handle token expiration
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const authStorage = localStorage.getItem('auth-storage');
                if (authStorage) {
                    const { state } = JSON.parse(authStorage);
                    if (state.refreshToken) {
                        const response = await axios.post(`${API_URL}/auth/refresh`, {
                            refreshToken: state.refreshToken,
                        });
                        const { token, refreshToken } = response.data.data;

                        // Update storage
                        const newState = { ...state, token, refreshToken };
                        localStorage.setItem('auth-storage', JSON.stringify({ state: newState }));

                        // Retry original request
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return api(originalRequest);
                    }
                }
            } catch (refreshError) {
                // Refresh token failed, logout user
                localStorage.removeItem('auth-storage');
                window.location.href = '/auth/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
