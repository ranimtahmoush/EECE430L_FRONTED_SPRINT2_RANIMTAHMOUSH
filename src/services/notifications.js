import axios from 'axios';

const API_BASE = '';

export const getNotifications = async (token) => {
  const res = await axios.get(`${API_BASE}/notifications`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  // Unwrap common shapes: plain array, { notifications: [] }, { data: [] }
  const d = res.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.notifications)) return d.notifications;
  if (Array.isArray(d?.data)) return d.data;
  return [];
};

export const markRead = async (token, id) => {
  const res = await axios.put(`${API_BASE}/notifications/${id}/read`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const markAllRead = async (token) => {
  const res = await axios.put(`${API_BASE}/notifications/read-all`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  }).catch(() =>
    // fallback: some backends use POST
    axios.post(`${API_BASE}/notifications/read-all`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
  );
  return res.data;
};

export const deleteNotification = async (token, id) => {
  const res = await axios.delete(`${API_BASE}/notifications/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};
