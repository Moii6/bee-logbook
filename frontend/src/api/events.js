import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL ?? '';
const API_URL = `${BASE}/api/events`;

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

export const getEvents    = ()         => axios.get(API_URL, authHeader());
export const getEvent     = (id)       => axios.get(`${API_URL}/${id}`, authHeader());
export const createEvent  = (data)     => axios.post(API_URL, data, authHeader());
export const updateEvent  = (id, data) => axios.put(`${API_URL}/${id}`, data, authHeader());
export const deleteEvent  = (id)       => axios.delete(`${API_URL}/${id}`, authHeader());
