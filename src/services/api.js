import axios from 'axios';
import Storage from '../utils/storage';

// IMPORTANTE: Cambia esta IP por la de tu máquina local
const API_BASE_URL = 'https://endotrophic-grewsomely-cynthia.ngrok-free.dev'; // Para web, localhost funciona

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

// Interceptor para agregar token a las requests
api.interceptors.request.use(
    async (config) => {
        try {
            const token = await Storage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
                // También mantenerlo en global para compatibilidad
                global.token = token;
            }
        } catch (error) {
            console.log('Token retrieval error:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor para manejar errores
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        console.log('API Error:', error.response?.status, error.response?.data);
        
        if (error.response?.status === 401) {
            // Token expirado o inválido
            await Storage.removeItem('token');
            global.token = null;
            
            // Redirigir al login si estamos en web
            if (typeof window !== 'undefined' && window.location) {
                window.location.href = '/';
            }
        }
        
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: (username, password) => 
        api.post('/auth/login', { username, password }),
};

export const productsAPI = {
    getProducts: () => api.get('/products'),
    createProduct: (productData) => api.post('/products', productData),
    updateProduct: (id, productData) => api.put(`/products/${id}`, productData),
    deleteProduct: (id) => api.delete(`/products/${id}`),
};

export default api;