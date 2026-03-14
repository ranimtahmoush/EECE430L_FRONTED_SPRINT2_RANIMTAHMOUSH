import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSystemStats } from '../services/admin';
import { useAuth } from '../hooks/useAuth';

const AdminDashboard = () => {
  const { token } = useAuth();
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    getSystemStats(token)
      .then(setStats)
      .catch(() => setError('Failed to load system statistics.'))
      .finally(() => setLoading(false));
  }, [token]);

  const card = (label, val, color = '#4fc3f7') => (
    <div key={label} style={{
      background: '#1a2744',
      borderRadius: 10,
      padding: '20px 28px',
      minWidth: 160,
      textAlign: 'center',
      boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ fontSize: 30, fontWeight: 700, color }}>{val ?? 'N/A'}</div>
      <div style={{ fontSize: 12, color: '#9ab', marginTop: 6 }}>{label}</div>
    </div>
  );

  return (
    <div style={{ paddingTop: 40 }}>
      <div style={{ padding: '28px 32px' }}>
        <h1 style={{ marginTop: 0, marginBottom: 6 }}>Admin Dashboard</h1>
        <p style={{ color: '#888', marginBottom: 24, fontSize: 14 }}>System-wide statistics overview.</p>

        {error && <div style={{ color: '#ef5350', marginBottom: 16 }}>{error}</div>}
        {loading && <div style={{ color: '#888' }}>Loading statistics...</div>}

        {stats && (
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {card('Total Users',        stats.total_users        ?? stats.users_count,      '#4fc3f7')}
            {card('Total Transactions', stats.total_transactions ?? stats.transaction_count, '#66bb6a')}
            {card('USD->LBP avg',        stats.usd_to_lbp_avg    ?? stats.usd_to_lbp?.mean, '#ffb74d')}
            {card('LBP->USD avg',        stats.lbp_to_usd_avg    ?? stats.lbp_to_usd?.mean, '#ff8a65')}
            {card('Active Users',       stats.active_users,                                 '#ce93d8')}
            {card('P2P Trades',         stats.total_trades      ?? stats.p2p_trades,        '#80cbc4')}
          </div>
        )}
        {!loading && !stats && !error && <p style={{ color: '#888' }}>No statistics available.</p>}

        <div style={{
          marginTop: 36,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 14,
          maxWidth: 860,
        }}>
          {[
            { to: '/ranim-tahmoush/admin/users',        icon: 'Users',         label: 'Manage Users',   desc: 'View, suspend & activate accounts' },
            { to: '/ranim-tahmoush/admin/system-stats', icon: 'System Stats',  label: 'System Stats',   desc: 'Dedicated system metrics screen'   },
            { to: '/ranim-tahmoush/admin/audit-logs',   icon: 'Audit Logs',    label: 'Audit Logs',     desc: 'Append-only event history'         },
            { to: '/ranim-tahmoush/admin/data-quality', icon: 'Data Quality',  label: 'Data Quality',   desc: 'Outliers & rate source tracking'   },
            { to: '/ranim-tahmoush/admin/backup',       icon: 'Backup',        label: 'Backup/Restore', desc: 'Manage database backups'           },
          ].map(({ to, icon, label, desc }) => (
            <Link key={to} to={to} style={{
              background: '#161f2e', border: '1px solid #1e3a5f', borderRadius: 8,
              padding: '16px 18px', textDecoration: 'none', color: 'inherit', display: 'block',
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#4fc3f7'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#1e3a5f'}
            >
              <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 12, color: '#888' }}>{desc}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
