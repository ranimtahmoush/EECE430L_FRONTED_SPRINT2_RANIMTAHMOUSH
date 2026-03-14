import axios from 'axios';

const API_BASE = '';

export const getAlerts = async (token) => {
  const res = await axios.get(`${API_BASE}/alerts`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const d = res.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.alerts)) return d.alerts;
  if (Array.isArray(d?.data)) return d.data;
  return [];
};

// Try a dedicated triggered-alerts endpoint; falls back to filtering getAlerts
export const getTriggeredAlerts = async (token) => {
  try {
    const res = await axios.get(`${API_BASE}/alerts/triggered`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const d = res.data;
    if (Array.isArray(d)) return d;
    if (Array.isArray(d?.alerts)) return d.alerts;
    if (Array.isArray(d?.data)) return d.data;
    return [];
  } catch {
    // Fallback: filter full alerts list for triggered ones
    try {
      const all = await getAlerts(token);
      return all.filter(a => a.triggered || a.is_triggered || a.status === 'triggered');
    } catch {
      return [];
    }
  }
};

export const createAlert = async (token, data) => {
  const res = await axios.post(`${API_BASE}/alerts`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const deleteAlert = async (token, alertId) => {
  const res = await axios.delete(`${API_BASE}/alerts/${alertId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};
