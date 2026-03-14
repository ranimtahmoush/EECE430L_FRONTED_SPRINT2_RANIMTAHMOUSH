import axios from 'axios';

const API_BASE = '';

export const login = async (username, password) => {
  const res = await axios.post(`${API_BASE}/auth/login`, { username, password });
  return res.data;
};

export const register = async (username, password) => {
  const res = await axios.post(`${API_BASE}/auth/register`, { username, password });
  return res.data;
};

export const getCurrentUser = async (token) => {
  const res = await axios.get(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};
