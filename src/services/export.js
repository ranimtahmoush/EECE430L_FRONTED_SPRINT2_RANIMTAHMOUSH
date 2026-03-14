import axios from 'axios';

const API_BASE = '';

export const exportTransactions = async (token) => {
  const res = await axios.get(`${API_BASE}/export/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
    responseType: 'blob'
  });
  return res.data;
};
