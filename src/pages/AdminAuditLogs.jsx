import React, { useCallback, useEffect, useState } from 'react';
import { getAuditLogs } from '../services/admin';
import { useAuth } from '../hooks/useAuth';

const AdminAuditLogs = () => {
  const { token } = useAuth();
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [search,  setSearch]  = useState('');

  const fetchLogs = useCallback(() => {
    if (!token) {
      setLogs([]);
      setLoading(false);
      return;
    }

    setError('');
    setLoading(true);
    getAuditLogs(token)
      .then(d => setLogs(Array.isArray(d) ? d : []))
      .catch(() => setError('Failed to load audit logs.'))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const filtered = logs.filter(l =>
    !search || JSON.stringify(l).toLowerCase().includes(search.toLowerCase())
  );

  const ACTION_COLORS = {
    login:    '#66bb6a',
    logout:   '#9ab',
    create:   '#4fc3f7',
    update:   '#ffb74d',
    delete:   '#ef5350',
    suspend:  '#ff8a65',
    activate: '#66bb6a',
    backup:   '#ce93d8',
    restore:  '#ce93d8',
  };
  const actionColor = (action = '') => {
    const key = Object.keys(ACTION_COLORS).find(k => action.toLowerCase().includes(k));
    return key ? ACTION_COLORS[key] : '#9ab';
  };

  return (
    <div style={{ paddingTop: 40 }}>
      <div style={{ padding: '28px 32px' }}>
        <h1 style={{ marginTop: 0 }}>
          📋 Audit Logs{' '}
          <span style={{ fontSize: 13, color: '#888', fontWeight: 400 }}>(append-only)</span>
        </h1>

        {error && <div style={{ color: '#ef5350', marginBottom: 10 }}>{error}</div>}

        <div style={{ display: 'flex', gap: 10, marginBottom: 14, alignItems: 'center' }}>
          <input
            placeholder="Filter logs…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: 4, border: '1px solid #555', background: '#1a1a1a', color: '#fff', width: 300, fontSize: 13 }}
          />
          <button onClick={fetchLogs} style={{ padding: '7px 14px', fontSize: 13 }}>↻ Refresh</button>
          <span style={{ color: '#888', fontSize: 12 }}>{filtered.length} entries</span>
        </div>

        {loading && <div style={{ color: '#888' }}>Loading…</div>}

        <div style={{
          maxHeight: 540,
          overflowY: 'auto',
          background: '#0d1117',
          borderRadius: 6,
          border: '1px solid #2a2a2a',
          fontFamily: 'monospace',
        }}>
          {filtered.map((l, i) => (
            <div key={l.id ?? i} style={{
              borderBottom: '1px solid #1a1a1a',
              padding: '8px 16px',
              display: 'grid',
              gridTemplateColumns: '200px auto 1fr',
              gap: 12,
              alignItems: 'baseline',
              fontSize: 12,
            }}>
              <span style={{ color: '#666', whiteSpace: 'nowrap' }}>
                {l.timestamp ?? l.created_at ?? l.time ?? `Entry #${i + 1}`}
              </span>
              <span style={{
                background: actionColor(l.action ?? l.event),
                color: '#000',
                fontSize: 11,
                padding: '1px 7px',
                borderRadius: 3,
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}>
                {(l.action ?? l.event ?? 'LOG').toUpperCase()}
              </span>
              <span style={{ color: '#ccc' }}>
                {l.detail ?? l.description ?? l.message ?? '—'}
                {l.user_id && <span style={{ color: '#9ab', marginLeft: 10 }}>uid:{l.user_id}</span>}
                {l.user    && <span style={{ color: '#9ab', marginLeft: 10 }}>by {l.user}</span>}
                {l.ip      && <span style={{ color: '#666', marginLeft: 10 }}>{l.ip}</span>}
              </span>
            </div>
          ))}
          {!loading && filtered.length === 0 && (
            <div style={{ padding: 20, color: '#888', textAlign: 'center', fontSize: 13 }}>
              No audit log entries.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAuditLogs;
