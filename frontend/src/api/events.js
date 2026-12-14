import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL ?? '';
const API_URL = `${BASE}/api/events`;

const api = axios.create({ baseURL: API_URL });

// Adjunta el token vigente en cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el token es inválido/expirado (401), notifica para cerrar sesión
let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => { unauthorizedHandler = fn; };

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && unauthorizedHandler) unauthorizedHandler();
    return Promise.reject(err);
  },
);

export const getEvents    = ()         => api.get('');
export const getEvent     = (id)       => api.get(`/${id}`);
export const createEvent  = (data)     => api.post('', data);
export const updateEvent  = (id, data) => api.put(`/${id}`, data);
export const deleteEvent  = (id)       => api.delete(`/${id}`);
