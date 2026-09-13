import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL ?? '';
const API = `${BASE}/api/auth`;

export const register = (data) => axios.post(`${API}/register`, data);
export const login    = (data) => axios.post(`${API}/login`, data);
