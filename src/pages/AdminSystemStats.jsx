import React, { useCallback, useEffect, useState } from 'react';
import { getSystemStats } from '../services/admin';
import { useAuth } from '../hooks/useAuth';

const AdminSystemStats = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    if (!token) {
      setStats(null);
      setLoading(false);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const payload = await getSystemStats(token);
      setStats(payload ?? {});
    } catch {
      setError('Failed to load system-wide statistics.');
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const card = (label, value, color = '#4fc3f7') => (
    <div key={label} style={{
      background: '#1a2744',
      borderRadius: 10,
      padding: '16px 20px',
      minWidth: 180,
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ fontSize: 26, fontWeight: 700, color }}>{value ?? 'N/A'}</div>
      <div style={{ fontSize: 12, color: '#9ab', marginTop: 4 }}>{label}</div>
    </div>
  );

  return (
    <div style={{ paddingTop: 40 }}>
      <div style={{ padding: '28px 32px' }}>
        <h1 style={{ marginTop: 0, marginBottom: 6 }}>System-wide Stats</h1>
        <p style={{ color: '#888', marginBottom: 18, fontSize: 14 }}>
          Dedicated admin screen for system statistics.
        </p>

        <button onClick={loadStats} style={{ marginBottom: 18, padding: '6px 14px', fontSize: 13 }}>
          Refresh
        </button>

        {error && <div style={{ color: '#ef5350', marginBottom: 12 }}>{error}</div>}
        {loading && <div style={{ color: '#888' }}>Loading...</div>}

        {!loading && stats && (
          <>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 24 }}>
              {card('Total Users', stats.total_users ?? stats.users_count, '#4fc3f7')}
              {card('Total Transactions', stats.total_transactions ?? stats.transaction_count, '#66bb6a')}
              {card('Active Users', stats.active_users, '#ce93d8')}
              {card('P2P Trades', stats.total_trades ?? stats.p2p_trades, '#80cbc4')}
              {card('USD->LBP Avg', stats.usd_to_lbp_avg ?? stats.usd_to_lbp?.mean, '#ffb74d')}
              {card('LBP->USD Avg', stats.lbp_to_usd_avg ?? stats.lbp_to_usd?.mean, '#ff8a65')}
            </div>

            <div style={{ background: '#111827', borderRadius: 8, border: '1px solid #1f2937', padding: 14 }}>
              <h3 style={{ marginTop: 0 }}>Raw Payload</h3>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: '#d1d5db' }}>
                {JSON.stringify(stats, null, 2)}
              </pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminSystemStats;
