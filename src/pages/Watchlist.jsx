import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getWatchlist, addToWatchlist, removeFromWatchlist } from '../services/watchlist';
import { useAuth } from '../hooks/useAuth';
import { parseApiError } from '../utils/apiError';

const BASE = '/ranim-tahmoush';

const normalizeText = (value) => String(value ?? '').trim().toLowerCase();

const getWatchlistId = (item) => item?.id ?? item?.watchlist_id ?? item?.item_id;

const getWatchlistLabel = (item) => item?.label ?? item?.name ?? item?.title ?? item?.symbol ?? 'Unnamed item';

const getWatchlistNote = (item) => item?.note ?? item?.description ?? item?.memo ?? '';

const isDuplicateWatchlistItem = (items, label) => {
  const normalizedLabel = normalizeText(label);
  return items.some((item) => normalizeText(getWatchlistLabel(item)) === normalizedLabel);
};

const Watchlist = () => {
  const { token, displayName, user } = useAuth();
  const [watchlist, setWatchlist] = useState([]);
  const [form, setForm] = useState({ label: '', note: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const currentUserName = displayName || user?.username || user?.email || user?.sub || 'your account';

  const fetchWatchlist = useCallback(async ({ showError = true } = {}) => {
    if (!token) {
      setWatchlist([]);
      return;
    }

    setLoadingList(true);
    try {
      const items = await getWatchlist(token);
      setWatchlist(Array.isArray(items) ? items : []);
    } catch (err) {
      setWatchlist([]);
      if (showError) {
        setError(parseApiError(err).msg || 'Failed to load watchlist.');
      }
    } finally {
      setLoadingList(false);
    }
  }, [token]);

  useEffect(() => {
    fetchWatchlist({ showError: false });
  }, [fetchWatchlist]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('You must be logged in to manage your watchlist.');
      return;
    }

    const trimmedLabel = form.label.trim();
    const trimmedNote = form.note.trim();

    if (!trimmedLabel) {
      setError('Label is required.');
      return;
    }

    if (isDuplicateWatchlistItem(watchlist, trimmedLabel)) {
      setError('This item is already in your watchlist.');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await addToWatchlist(token, { label: trimmedLabel, note: trimmedNote });
      await fetchWatchlist({ showError: false });
      setSuccess('Added to watchlist!');
      setForm({ label: '', note: '' });
    } catch (err) {
      const { msg } = parseApiError(err);
      setError(msg || 'Failed to add to watchlist.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    if (!token) {
      setError('You must be logged in to manage your watchlist.');
      return;
    }

    setError('');
    setSuccess('');
    setRemovingId(id);

    try {
      await removeFromWatchlist(token, id);
      await fetchWatchlist({ showError: false });
      setSuccess('Removed from watchlist!');
    } catch (err) {
      const { msg } = parseApiError(err);
      setError(msg || 'Failed to remove from watchlist.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '24px 16px' }}>
      <h1>Watchlist</h1>
      <p style={{ marginTop: 0, color: '#666' }}>
        Saved favorites are linked to {currentUserName} and synced with the backend.
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Link to={`${BASE}/watchlist/add`}>Add Screen</Link>
        <Link to={`${BASE}/watchlist/remove`}>Remove Screen</Link>
      </div>

      <form onSubmit={handleAdd} style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
        <input
          type="text"
          name="label"
          placeholder="Label"
          value={form.label}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="note"
          placeholder="Note"
          value={form.note}
          onChange={handleChange}
        />
        <button type="submit" disabled={loading || !token}>
          {loading ? 'Adding...' : 'Add to Watchlist'}
        </button>
      </form>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {success && <div style={{ color: 'green' }}>{success}</div>}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <h2 style={{ marginBottom: 8 }}>My Watchlist</h2>
        <button type="button" onClick={() => fetchWatchlist()} disabled={loadingList || !token}>
          {loadingList ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {loadingList ? (
        <p>Loading saved items...</p>
      ) : watchlist.length === 0 ? (
        <p>No saved items yet.</p>
      ) : (
        <ul style={{ paddingLeft: 20 }}>
          {watchlist.map((item) => {
            const itemId = getWatchlistId(item);
            const label = getWatchlistLabel(item);
            const note = getWatchlistNote(item);

            return (
              <li key={itemId ?? `${label}-${note}`} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <strong>{label}</strong>
                    {note ? <span> - {note}</span> : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(itemId)}
                    disabled={itemId == null || removingId === itemId}
                  >
                    {removingId === itemId ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Watchlist;
