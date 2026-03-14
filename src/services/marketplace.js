import axios from 'axios';

const API_BASE = '';

export const getOffers = async (token) => {
  const res = await axios.get(`${API_BASE}/p2p/offers`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const createOffer = async (token, data) => {
  const res = await axios.post(`${API_BASE}/p2p/offers`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const acceptOffer = async (token, offerId) => {
  const res = await axios.post(`${API_BASE}/p2p/offers/${offerId}/accept`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const cancelOffer = async (token, offerId) => {
  const res = await axios.post(`${API_BASE}/p2p/offers/${offerId}/cancel`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const getMyTrades = async (token) => {
  const res = await axios.get(`${API_BASE}/p2p/my-trades`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};
