import React, { useEffect, useState } from 'react';
import { getOffers, createOffer, acceptOffer, cancelOffer, getMyTrades } from '../services/marketplace';
import { useAuth } from '../hooks/useAuth';
import { useRateLimit } from '../hooks/useRateLimit';
import { parseApiError } from '../utils/apiError';

// Decode JWT payload to get current user's identity
const getJwtIdentity = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    // Flask-JWT-Extended uses 'sub' or 'identity'
    return payload.sub ?? payload.identity ?? payload.user_id ?? null;
  } catch {
    return null;
  }
};

const MarketplaceOffers = () => {
  const { token } = useAuth();
  const { cooldown: createCooldown, startCooldown: startCreateCooldown, isLimited: isCreateLimited } = useRateLimit(15);
  const { cooldown: acceptCooldown, startCooldown: startAcceptCooldown, isLimited: isAcceptLimited } = useRateLimit(15);
  const [offers, setOffers] = useState([]);
  const [myTrades, setMyTrades] = useState([]);
  const [form, setForm] = useState({ offer_type: 'buy', usd_amount: '', lbp_amount: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchOffers = () => {
    if (!token) return;
    getOffers(token).then(setOffers).catch(() => setOffers([]));
    getMyTrades(token).then(setMyTrades).catch(() => setMyTrades([]));
  };

  useEffect(() => {
    fetchOffers();
    // eslint-disable-next-line
  }, [token, success]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleCreate = async e => {
    e.preventDefault();
    // Client-side validation
    if (Number(form.usd_amount) <= 0 || Number(form.lbp_amount) <= 0) {
      setError('Amounts must be greater than zero.');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await createOffer(token, {
        offer_type: form.offer_type,
        usd_amount: Number(form.usd_amount),
        lbp_amount: Number(form.lbp_amount)
      });
      setSuccess('Offer created!');
      setForm({ offer_type: 'buy', usd_amount: '', lbp_amount: '' });
    } catch (err) {
      const { msg, isRateLimit } = parseApiError(err);
      setError(msg);
      if (isRateLimit) startCreateCooldown();
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    setError('');
    setSuccess('');
    try {
      await acceptOffer(token, id);
      setSuccess('Offer accepted!');
    } catch (err) {
      const { msg, isRateLimit } = parseApiError(err);
      setError(msg);
      if (isRateLimit) startAcceptCooldown();
    }
  };

  const handleCancel = async (id) => {
    setError('');
    setSuccess('');
    try {
      await cancelOffer(token, id);
      setSuccess('Offer cancelled!');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to cancel offer');
    }
  };

  return (
    <div>
      <h1>P2P Exchange Marketplace</h1>
      <form onSubmit={handleCreate}>
        <select name="offer_type" value={form.offer_type} onChange={handleChange}>
          <option value="buy">Buy</option>
          <option value="sell">Sell</option>
        </select>
        <input
          type="number"
          name="usd_amount"
          placeholder="USD Amount"
          value={form.usd_amount}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="lbp_amount"
          placeholder="LBP Amount"
          value={form.lbp_amount}
          onChange={handleChange}
          required
        />
        <button type="submit" disabled={loading || isCreateLimited}>
          {isCreateLimited ? `Wait ${createCooldown}s...` : loading ? 'Creating...' : 'Create Offer'}
        </button>
      </form>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {success && <div style={{ color: 'green' }}>{success}</div>}
      <h2>Open Offers</h2>
      <ul>
        {offers.map(offer => {
          const myId = getJwtIdentity(token);
          // Check all common field names the backend might use for the offer ID
          const offerId = offer.id ?? offer.offer_id ?? offer.p2p_id;
          // Check all common field names the backend might use for owner
          const offerOwnerId = offer.user_id ?? offer.poster_id ?? offer.owner_id ?? offer.created_by;
          const isOwn = offer.is_own ?? (myId !== null && String(offerOwnerId) === String(myId));
          return (
            <li key={offerId}>
              {offer.offer_type.toUpperCase()} | {offer.usd_amount} USD, {offer.lbp_amount} LBP | Status: {offer.status}
              {isOwn && <span style={{ color: '#aaa', fontSize: 12, marginLeft: 6 }}>(yours)</span>}
              {offer.status === 'open' && (
                <>
                  <button onClick={() => handleAccept(offerId)} disabled={isOwn || isAcceptLimited}>
                    {isAcceptLimited ? `Wait ${acceptCooldown}s...` : 'Accept'}
                  </button>
                  <button onClick={() => handleCancel(offerId)} disabled={!isOwn}>
                    Cancel
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <h2>My Trades</h2>
      <ul>
        {myTrades.map(trade => (
          <li key={trade.id}>
            {trade.offer_type.toUpperCase()} | {trade.usd_amount} USD, {trade.lbp_amount} LBP | Status: {trade.status}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MarketplaceOffers;
