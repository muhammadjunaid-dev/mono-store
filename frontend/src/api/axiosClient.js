import axios from 'axios';

// TODO(security): Migrate JWT storage from localStorage to HttpOnly Secure cookies when backend cookie auth is introduced.
const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

axiosClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('mono_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('mono_token');
            localStorage.removeItem('mono_user');
        }
        return Promise.reject(error);
    }
);

export default axiosClient;
