import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getWatchlist, removeFromWatchlist } from '../services/watchlist';
import { useAuth } from '../hooks/useAuth';
import { parseApiError } from '../utils/apiError';

const BASE = '/ranim-tahmoush';

const getWatchlistId = (item) => item?.id ?? item?.watchlist_id ?? item?.item_id;
const getWatchlistLabel = (item) => item?.label ?? item?.name ?? item?.title ?? item?.symbol ?? 'Unnamed item';
const getWatchlistNote = (item) => item?.note ?? item?.description ?? item?.memo ?? '';

const WatchlistRemove = () => {
  const { token } = useAuth();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadWatchlist = useCallback(async () => {
    if (!token) {
      setWatchlist([]);
      setLoading(false);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const items = await getWatchlist(token);
      setWatchlist(Array.isArray(items) ? items : []);
    } catch (err) {
      setWatchlist([]);
      setError(parseApiError(err).msg || 'Failed to load watchlist.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadWatchlist();
  }, [loadWatchlist]);

  const handleRemove = async (id) => {
    if (!token) {
      setError('You must be logged in to remove watchlist items.');
      return;
    }

    setError('');
    setSuccess('');
    setRemovingId(id);
    try {
      await removeFromWatchlist(token, id);
      setSuccess('Item removed from watchlist.');
      await loadWatchlist();
    } catch (err) {
      setError(parseApiError(err).msg || 'Failed to remove item.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '24px 16px' }}>
      <h1>Remove from Watchlist</h1>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Link to={`${BASE}/watchlist`}>Watchlist List</Link>
        <Link to={`${BASE}/watchlist/add`}>Add Screen</Link>
      </div>

      {error && <p style={{ color: '#ef5350' }}>{error}</p>}
      {success && <p style={{ color: '#66bb6a' }}>{success}</p>}

      {loading ? (
        <p>Loading items...</p>
      ) : watchlist.length === 0 ? (
        <p>No saved items to remove.</p>
      ) : (
        <ul style={{ paddingLeft: 18 }}>
          {watchlist.map((item) => {
            const itemId = getWatchlistId(item);
            const label = getWatchlistLabel(item);
            const note = getWatchlistNote(item);
            return (
              <li key={itemId ?? `${label}-${note}`} style={{ marginBottom: 10 }}>
                <span>
                  <strong>{label}</strong>
                  {note ? <span> - {note}</span> : null}
                </span>{' '}
                <button
                  type="button"
                  onClick={() => handleRemove(itemId)}
                  disabled={itemId == null || removingId === itemId}
                >
                  {removingId === itemId ? 'Removing...' : 'Remove'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default WatchlistRemove;
