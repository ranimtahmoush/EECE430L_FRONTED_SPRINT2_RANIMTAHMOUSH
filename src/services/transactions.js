import axios from 'axios';

const API_BASE = '';

export const createTransaction = async (token, data) => {
  const res = await axios.post(`${API_BASE}/transaction`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const validateTransaction = async (token, data) => {
  const res = await axios.post(`${API_BASE}/validate`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const getMyTransactions = async (token) => {
  // Try /transaction first (backend filters by user via JWT), fall back to /transactions plural alias
  let res;
  try {
    res = await axios.get(`${API_BASE}/transaction`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch {
    res = await axios.get(`${API_BASE}/transactions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
  // Unwrap common response shapes: plain array, { transactions: [] }, { data: [] }
  const d = res.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.transactions)) return d.transactions;
  if (Array.isArray(d?.data)) return d.data;
  return [];
};
