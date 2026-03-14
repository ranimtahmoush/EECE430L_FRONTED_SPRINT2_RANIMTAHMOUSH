import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { addToWatchlist, getWatchlist } from '../services/watchlist';
import { useAuth } from '../hooks/useAuth';
import { parseApiError } from '../utils/apiError';

const BASE = '/ranim-tahmoush';

const normalizeText = (value) => String(value ?? '').trim().toLowerCase();
const getWatchlistLabel = (item) => item?.label ?? item?.name ?? item?.title ?? item?.symbol ?? '';

const WatchlistAdd = () => {
  const { token } = useAuth();
  const [watchlist, setWatchlist] = useState([]);
  const [form, setForm] = useState({ label: '', note: '' });
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadWatchlist = useCallback(async () => {
    if (!token) {
      setWatchlist([]);
      return;
    }

    setLoadingList(true);
    try {
      const items = await getWatchlist(token);
      setWatchlist(Array.isArray(items) ? items : []);
    } catch {
      setWatchlist([]);
    } finally {
      setLoadingList(false);
    }
  }, [token]);

  useEffect(() => {
    loadWatchlist();
  }, [loadWatchlist]);

  const alreadyExists = watchlist.some(
    (item) => normalizeText(getWatchlistLabel(item)) === normalizeText(form.label)
  );

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('You must be logged in to add watchlist items.');
      return;
    }

    const label = form.label.trim();
    const note = form.note.trim();
    if (!label) {
      setError('Label is required.');
      return;
    }

    if (alreadyExists) {
      setError('This item is already in your watchlist.');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await addToWatchlist(token, { label, note });
      setSuccess('Item added to watchlist.');
      setForm({ label: '', note: '' });
      await loadWatchlist();
    } catch (err) {
      setError(parseApiError(err).msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '24px 16px' }}>
      <h1>Add to Watchlist</h1>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Link to={`${BASE}/watchlist`}>Watchlist List</Link>
        <Link to={`${BASE}/watchlist/remove`}>Remove Screen</Link>
      </div>

      <form onSubmit={handleAdd} style={{ display: 'grid', gap: 10, maxWidth: 420 }}>
        <input
          type="text"
          name="label"
          placeholder="Item label"
          value={form.label}
          onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))}
          required
        />
        <input
          type="text"
          name="note"
          placeholder="Optional note"
          value={form.note}
          onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
        />
        <button type="submit" disabled={loading || !token || alreadyExists}>
          {loading ? 'Adding...' : alreadyExists ? 'Already Added' : 'Add to Watchlist'}
        </button>
      </form>

      {error && <p style={{ color: '#ef5350' }}>{error}</p>}
      {success && <p style={{ color: '#66bb6a' }}>{success}</p>}
      <p style={{ color: '#888', fontSize: 13 }}>
        {loadingList ? 'Checking current watchlist...' : `${watchlist.length} item(s) currently saved.`}
      </p>
    </div>
  );
};

export default WatchlistAdd;
