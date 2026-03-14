import React, { useCallback, useEffect, useState } from 'react';
import { getDataQuality } from '../services/admin';
import { useAuth } from '../hooks/useAuth';

const th = { padding: '9px 12px', background: '#1565c0', color: '#fff', textAlign: 'left', fontWeight: 600, fontSize: 13 };
const td = { padding: '8px 12px', borderBottom: '1px solid #2a2a2a', fontSize: 13 };

const AdminDataQuality = () => {
  const { token } = useAuth();
  const [quality, setQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const load = useCallback(() => {
    if (!token) {
      setQuality(null);
      setLoading(false);
      return;
    }

    setError('');
    setLoading(true);
    getDataQuality(token)
      .then(setQuality)
      .catch(() => setError('Failed to load data quality information.'))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const metric = (label, val, color = '#4fc3f7') => (
    <div key={label} style={{
      background: '#1a1a1a',
      borderRadius: 8,
      padding: '14px 20px',
      minWidth: 150,
      borderLeft: `4px solid ${color}`,
    }}>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>{val ?? 'N/A'}</div>
      <div style={{ fontSize: 12, color: '#9ab', marginTop: 4 }}>{label}</div>
    </div>
  );

  const outliers = quality?.outlier_transactions ?? quality?.outliers_list ?? quality?.outliers ?? [];
  const rateSources = quality?.rate_sources ?? quality?.sources_breakdown ?? quality?.source_counts ?? null;

  return (
    <div style={{ paddingTop: 40 }}>
      <div style={{ padding: '28px 32px' }}>
        <h1 style={{ marginTop: 0 }}>🔍 Data Quality Monitor</h1>

        {error && <div style={{ color: '#ef5350', marginBottom: 10 }}>{error}</div>}
        <button onClick={load} style={{ marginBottom: 18, padding: '6px 14px', fontSize: 13 }}>↻ Refresh</button>

        {loading && <div style={{ color: '#888' }}>Loading…</div>}

        {quality && (
          <>
            {/* Metrics */}
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 28 }}>
              {metric('Transactions (72h)', quality.transactions_last_72h ?? quality.recent_count,       '#4fc3f7')}
              {metric('Quality Score',      quality.quality_score,                                        '#66bb6a')}
              {metric('Outliers Detected',  quality.outliers ?? quality.outlier_count ?? 0,               '#ffb74d')}
              {metric('Missing Fields',     quality.missing_fields ?? quality.null_count ?? 0,            '#ef5350')}
              {metric('Rate Source',        quality.rate_source ?? quality.source,                        '#ce93d8')}
            </div>

            {/* Rate source breakdown */}
            {rateSources && Object.keys(rateSources).length > 0 && (
              <section style={{ marginBottom: 28 }}>
                <h3 style={{ marginBottom: 10 }}>Rate Source Tracking</h3>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {Object.entries(rateSources).map(([src, cnt]) => (
                    <div key={src} style={{
                      background: '#1a2744', padding: '10px 18px', borderRadius: 6, fontSize: 13,
                      border: '1px solid #1e3a5f',
                    }}>
                      <span style={{ color: '#4fc3f7', fontWeight: 600 }}>{src}</span>
                      <span style={{ color: '#888', marginLeft: 8 }}>× {cnt}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Outlier transactions */}
            <section>
              <h3 style={{ marginBottom: 10 }}>
                Outlier Transactions
                <span style={{ color: '#888', fontWeight: 400, fontSize: 13, marginLeft: 8 }}>
                  ({outliers.length})
                </span>
              </h3>
              {outliers.length === 0 ? (
                <div style={{ color: '#66bb6a', fontSize: 14 }}>✓ No outlier transactions detected.</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', background: '#111' }}>
                    <thead>
                      <tr>
                        <th style={th}>ID</th>
                        <th style={th}>USD Amount</th>
                        <th style={th}>LBP Amount</th>
                        <th style={th}>Implied Rate</th>
                        <th style={th}>Direction</th>
                        <th style={th}>Date</th>
                        <th style={th}>Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {outliers.map((o, i) => (
                        <tr key={o.id ?? i}>
                          <td style={td}>{o.id ?? i + 1}</td>
                          <td style={td}>{o.usd_amount ?? '—'}</td>
                          <td style={td}>{o.lbp_amount ?? '—'}</td>
                          <td style={td}>
                            {o.rate ?? (o.lbp_amount && o.usd_amount
                              ? (o.lbp_amount / o.usd_amount).toFixed(0)
                              : 'N/A')}
                          </td>
                          <td style={td}>{o.usd_to_lbp ?? o.direction === 'usd_to_lbp' ? 'USD→LBP' : 'LBP→USD'}</td>
                          <td style={td}>{o.added_date ?? o.date ?? '—'}</td>
                          <td style={{ ...td, color: '#ffb74d' }}>{o.reason ?? o.outlier_reason ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {!loading && !quality && !error && (
          <p style={{ color: '#888' }}>No data quality information available from the server.</p>
        )}
      </div>
    </div>
  );
};

export default AdminDataQuality;
