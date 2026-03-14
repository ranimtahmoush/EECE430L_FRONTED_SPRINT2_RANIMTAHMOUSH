import axios from 'axios';

const API_BASE = '';

const unwrap = (d) => {
  if (d && typeof d === 'object' && !Array.isArray(d)) {
    // { preferences: {...} } or { data: {...} } or plain object
    if (d.preferences && typeof d.preferences === 'object') return d.preferences;
    if (d.data && typeof d.data === 'object') return d.data;
  }
  return d ?? {};
};

export const getPreferences = async (token) => {
  const res = await axios.get(`${API_BASE}/preferences`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return unwrap(res.data);
};

export const updatePreferences = async (token, data) => {
  const res = await axios.put(`${API_BASE}/preferences`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return unwrap(res.data);
};
