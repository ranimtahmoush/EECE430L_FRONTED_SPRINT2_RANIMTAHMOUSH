import axios from 'axios';

const API_BASE = '';

export const getStats = async (token, days = 7) => {
  const res = await axios.get(`${API_BASE}/analytics/stats?days=${days}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const getTrends = async (token, days = 30, interval = 'day') => {
  const res = await axios.get(`${API_BASE}/analytics/trends?days=${days}&interval=${interval}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};
