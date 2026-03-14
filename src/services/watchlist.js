import axios from 'axios';

const API_BASE = '';

export const getWatchlist = async (token) => {
  const res = await axios.get(`${API_BASE}/watchlist`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const addToWatchlist = async (token, data) => {
  const res = await axios.post(`${API_BASE}/watchlist`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const removeFromWatchlist = async (token, id) => {
  const res = await axios.delete(`${API_BASE}/watchlist/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};
