import React, { useEffect, useState } from 'react';
import { getStats } from '../services/analytics';
import { useAuth } from '../hooks/useAuth';
import { parseApiError } from '../utils/apiError';

const Dashboard = () => {
  const { token, user, displayName, prefs } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  // Apply preference default when prefs load
  useEffect(() => {
    if (prefs?.analytics_days) setDays(Number(prefs.analytics_days));
  }, [prefs?.analytics_days]);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    setError('');
    getStats(token, days)
      .then(setStats)
      .catch(err => setError(parseApiError(err).msg))
      .finally(() => setLoading(false));
  }, [token, days]);

  return (
    <div>
      <h1>Welcome, {displayName || user?.username || user?.sub || 'User'}!</h1>
      <h2>Exchange Rate Dashboard</h2>
      <label>
        Analytics Range (days):
        <input type="number" min={1} max={90} value={days} onChange={e => setDays(e.target.value)} />
      </label>
      {loading && <div>Loading analytics...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {stats && (
        <div>
          <h3>Current Exchange Rate</h3>
          <div>USD→LBP: {stats.usd_to_lbp?.mean?.toLocaleString(undefined, { maximumFractionDigits: 2 }) || 'N/A'}</div>
          <div>LBP→USD: {stats.lbp_to_usd?.mean?.toLocaleString(undefined, { maximumFractionDigits: 2 }) || 'N/A'}</div>
          <h3>Analytics (last {stats.period_days} days)</h3>
          <div>
            <b>USD→LBP:</b> {stats.usd_to_lbp ? (
              <ul>
                <li>Min: {stats.usd_to_lbp.min}</li>
                <li>Max: {stats.usd_to_lbp.max}</li>
                <li>Avg: {stats.usd_to_lbp.mean}</li>
                <li>Median: {stats.usd_to_lbp.median}</li>
                <li>Std Dev: {stats.usd_to_lbp.std_dev}</li>
              </ul>
            ) : 'N/A'}
          </div>
          <div>
            <b>LBP→USD:</b> {stats.lbp_to_usd ? (
              <ul>
                <li>Min: {stats.lbp_to_usd.min}</li>
                <li>Max: {stats.lbp_to_usd.max}</li>
                <li>Avg: {stats.lbp_to_usd.mean}</li>
                <li>Median: {stats.lbp_to_usd.median}</li>
                <li>Std Dev: {stats.lbp_to_usd.std_dev}</li>
              </ul>
            ) : 'N/A'}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
