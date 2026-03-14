import React, { useCallback, useEffect, useState } from 'react';
import { triggerBackup, getBackupStatus, triggerRestore } from '../services/admin';
import { useAuth } from '../hooks/useAuth';
import { parseApiError } from '../utils/apiError';

const AdminBackup = () => {
  const { token } = useAuth();
  const [status,      setStatus]      = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState('');
  const [restoreFile, setRestoreFile] = useState(null);
  const [busy,        setBusy]        = useState(false);

  const loadStatus = useCallback(() => {
    if (!token) {
      setStatus(null);
      setLoading(false);
      return;
    }

    setError('');
    setLoading(true);
    getBackupStatus(token)
      .then(setStatus)
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  const handleBackup = async () => {
    setError(''); setSuccess(''); setBusy(true);
    try {
      await triggerBackup(token);
      setSuccess('Backup triggered successfully!');
      loadStatus();
    } catch (e) { setError(parseApiError(e).msg); }
    finally { setBusy(false); }
  };

  const handleRestore = async () => {
    if (!restoreFile) { setError('Please select a backup file first.'); return; }
    setError(''); setSuccess(''); setBusy(true);
    try {
      await triggerRestore(token, restoreFile);
      setSuccess('Restore completed successfully!');
      setRestoreFile(null);
      loadStatus();
    } catch (e) { setError(parseApiError(e).msg); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ paddingTop: 40 }}>
      <div style={{ padding: '28px 32px', maxWidth: 580 }}>
        <h1 style={{ marginTop: 0 }}>💾 Backup / Restore</h1>

        {error   && <div style={{ color: '#ef5350', background: '#2a1515', padding: '10px 14px', borderRadius: 6, marginBottom: 14 }}>{error}</div>}
        {success && <div style={{ color: '#66bb6a', background: '#152a15', padding: '10px 14px', borderRadius: 6, marginBottom: 14 }}>{success}</div>}

        {/* Status */}
        <section style={{ background: '#1a1a1a', border: '1px solid #333', borderRadius: 8, padding: '18px 22px', marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 12px 0' }}>Backup Status</h3>
          {loading && <span style={{ color: '#888', fontSize: 13 }}>Loading…</span>}
          {!loading && !status && <span style={{ color: '#888', fontSize: 13 }}>Status unavailable.</span>}
          {status && (
            <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '8px 0', fontSize: 14 }}>
              <span style={{ color: '#9ab' }}>Last Backup:</span>
              <span>{status.last_backup ?? status.last_run ?? 'N/A'}</span>

              <span style={{ color: '#9ab' }}>Status:</span>
              <span style={{ color: status.status === 'ok' || status.status === 'success' ? '#66bb6a' : '#ffb74d', fontWeight: 600 }}>
                {status.status ?? 'N/A'}
              </span>

              {status.file && <><span style={{ color: '#9ab' }}>File:</span><span style={{ wordBreak: 'break-all' }}>{status.file}</span></>}
              {status.size && <><span style={{ color: '#9ab' }}>Size:</span><span>{status.size}</span></>}
            </div>
          )}
          <button onClick={loadStatus} style={{ marginTop: 14, padding: '6px 14px', fontSize: 13 }}>↻ Refresh Status</button>
        </section>

        {/* Trigger backup */}
        <section style={{ background: '#1a2744', border: '1px solid #1565c0', borderRadius: 8, padding: '18px 22px', marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 6px 0' }}>Trigger Backup</h3>
          <p style={{ color: '#9ab', fontSize: 13, margin: '0 0 14px 0' }}>
            Creates a new backup snapshot of the current database state.
          </p>
          <button
            onClick={handleBackup}
            disabled={busy}
            style={{
              background: busy ? '#333' : '#1565c0',
              color: '#fff', border: 'none',
              padding: '9px 22px', borderRadius: 6,
              cursor: busy ? 'not-allowed' : 'pointer',
              fontSize: 14, fontWeight: 600,
            }}
          >
            {busy ? '⏳ Working…' : '▶ Trigger Backup'}
          </button>
        </section>

        {/* Restore */}
        <section style={{ background: '#2a1515', border: '1px solid #c62828', borderRadius: 8, padding: '18px 22px' }}>
          <h3 style={{ margin: '0 0 6px 0', color: '#ef9a9a' }}>⚠ Restore from File</h3>
          <p style={{ color: '#9ab', fontSize: 13, margin: '0 0 14px 0' }}>
            Upload a backup file to restore the database. <b style={{ color: '#ef9a9a' }}>This cannot be undone.</b>
          </p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="file"
              onChange={e => setRestoreFile(e.target.files[0] || null)}
              style={{ flex: 1, minWidth: 200 }}
            />
            <button
              onClick={handleRestore}
              disabled={busy || !restoreFile}
              style={{
                background: busy || !restoreFile ? '#555' : '#c62828',
                color: '#fff', border: 'none',
                padding: '9px 22px', borderRadius: 6,
                cursor: busy || !restoreFile ? 'not-allowed' : 'pointer',
                fontSize: 14, fontWeight: 600,
              }}
            >
              {busy ? '⏳ Restoring…' : '⏫ Restore'}
            </button>
          </div>
          {restoreFile && (
            <p style={{ fontSize: 12, color: '#9ab', marginTop: 8 }}>
              Selected: <b>{restoreFile.name}</b> ({(restoreFile.size / 1024).toFixed(1)} KB)
            </p>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminBackup;
