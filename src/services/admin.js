import axios from 'axios';

const API_BASE = '';

const unwrapList = (d, key) => {
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.[key])) return d[key];
  if (Array.isArray(d?.data)) return d.data;
  return [];
};

export const getUsers = async (token) => {
  const res = await axios.get(`${API_BASE}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return unwrapList(res.data, 'users');
};

export const getAuditLogs = async (token) => {
  const res = await axios.get(`${API_BASE}/admin/audit-logs`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return unwrapList(res.data, 'logs');
};

export const getDataQuality = async (token) => {
  const res = await axios.get(`${API_BASE}/data-quality`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const d = res.data;
  return d?.data ?? d ?? {};
};

export const getSystemStats = async (token) => {
  // Try dedicated admin stats endpoint, fall back to generic analytics
  try {
    const res = await axios.get(`${API_BASE}/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data?.data ?? res.data ?? {};
  } catch {
    const res = await axios.get(`${API_BASE}/analytics/stats?days=30`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data?.data ?? res.data ?? {};
  }
};

export const suspendUser = async (token, userId) => {
  // Try PUT suspend, fall back to PATCH status
  try {
    const res = await axios.put(`${API_BASE}/admin/users/${userId}/suspend`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch {
    const res = await axios.patch(`${API_BASE}/admin/users/${userId}`, { status: 'suspended' }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  }
};

export const activateUser = async (token, userId) => {
  try {
    const res = await axios.put(`${API_BASE}/admin/users/${userId}/activate`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch {
    const res = await axios.patch(`${API_BASE}/admin/users/${userId}`, { status: 'active' }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  }
};

export const triggerBackup = async (token) => {
  // Try POST first, fall back to GET
  try {
    const res = await axios.post(`${API_BASE}/backup`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch {
    const res = await axios.get(`${API_BASE}/backup/manual`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  }
};

export const getBackupStatus = async (token) => {
  const res = await axios.get(`${API_BASE}/backup/status`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data?.data ?? res.data ?? {};
};

export const triggerRestore = async (token, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await axios.post(`${API_BASE}/backup/restore`, formData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};




