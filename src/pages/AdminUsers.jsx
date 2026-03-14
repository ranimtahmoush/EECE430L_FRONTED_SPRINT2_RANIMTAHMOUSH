import React, { useCallback, useEffect, useState } from 'react';
import { getUsers, suspendUser, activateUser } from '../services/admin';
import { useAuth } from '../hooks/useAuth';
import { parseApiError } from '../utils/apiError';

const th = { padding: '9px 12px', background: '#1565c0', color: '#fff', textAlign: 'left', fontWeight: 600, fontSize: 13 };
const td = { padding: '8px 12px', borderBottom: '1px solid #2a2a2a', fontSize: 13 };

const AdminUsers = () => {
  const { token } = useAuth();
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [search,  setSearch]  = useState('');
  const [busyUserId, setBusyUserId] = useState(null);

  const fetchUsers = useCallback(() => {
    if (!token) {
      setUsers([]);
      setLoading(false);
      return;
    }

    setError('');
    setLoading(true);
    getUsers(token)
      .then(d => setUsers(Array.isArray(d) ? d : []))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleSuspend = async (uid) => {
    setError(''); setSuccess('');
    setBusyUserId(uid);
    try   { await suspendUser(token, uid);  setSuccess('User suspended.');  fetchUsers(); }
    catch (e) { setError(parseApiError(e).msg); }
    finally { setBusyUserId(null); }
  };

  const handleActivate = async (uid) => {
    setError(''); setSuccess('');
    setBusyUserId(uid);
    try   { await activateUser(token, uid); setSuccess('User activated.'); fetchUsers(); }
    catch (e) { setError(parseApiError(e).msg); }
    finally { setBusyUserId(null); }
  };

  const filtered = users.filter(u => {
    if (!search) return true;
    const query = search.toLowerCase();
    return [u.username, u.full_name, u.name, u.email, u.id]
      .some(value => String(value ?? '').toLowerCase().includes(query));
  });

  const btn = (label, color, onClick, disabled = false) => (
    <button onClick={onClick} disabled={disabled} style={{
      background: color, color: '#fff', border: 'none',
      padding: '4px 14px', borderRadius: 4, cursor: 'pointer', fontSize: 12,
      opacity: disabled ? 0.65 : 1,
    }}>{label}</button>
  );

  return (
    <div style={{ paddingTop: 40 }}>
      <div style={{ padding: '28px 32px' }}>
        <h1 style={{ marginTop: 0 }}>👥 Users Management</h1>

        {error   && <div style={{ color: '#ef5350', background: '#2a1515', padding: '8px 14px', borderRadius: 6, marginBottom: 10 }}>{error}</div>}
        {success && <div style={{ color: '#66bb6a', background: '#152a15', padding: '8px 14px', borderRadius: 6, marginBottom: 10 }}>{success}</div>}

        <div style={{ display: 'flex', gap: 10, marginBottom: 14, alignItems: 'center' }}>
          <input
            placeholder="Search by username, name, email, or ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: 4, border: '1px solid #555', background: '#1a1a1a', color: '#fff', width: 320, fontSize: 13 }}
          />
          <button onClick={fetchUsers} style={{ padding: '7px 14px', fontSize: 13 }}>↻ Refresh</button>
          <span style={{ color: '#888', fontSize: 12 }}>{filtered.length} user{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {loading && <div style={{ color: '#888' }}>Loading…</div>}

        {!loading && (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: '#111' }}>
              <thead>
                <tr>
                  <th style={th}>ID</th>
                  <th style={th}>Username</th>
                  <th style={th}>Full Name</th>
                  <th style={th}>Email</th>
                  <th style={th}>Role</th>
                  <th style={th}>Status</th>
                  <th style={th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => {
                  const suspended = u.is_active === false || u.status === 'suspended' || u.status === 'banned';
                  const busy = busyUserId === u.id;
                  return (
                    <tr key={u.id} style={{ background: suspended ? '#1a1000' : 'transparent' }}>
                      <td style={td}>{u.id}</td>
                      <td style={td}><b>{u.username}</b></td>
                      <td style={td}>{u.full_name ?? u.name ?? '—'}</td>
                      <td style={td}>{u.email ?? u.mail ?? '—'}</td>
                      <td style={td}>
                        <span style={{
                          background: (u.role ?? '').toLowerCase() === 'admin' ? '#7b1fa2' : '#1565c0',
                          color: '#fff', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600
                        }}>{u.role ?? 'user'}</span>
                      </td>
                      <td style={td}>
                        <span style={{ color: suspended ? '#ffb74d' : '#66bb6a', fontWeight: 600 }}>
                          {suspended ? '⏸ Suspended/Banned' : '✓ Active'}
                        </span>
                      </td>
                      <td style={td}>
                        {(u.role ?? '').toLowerCase() !== 'admin' && (
                          suspended
                            ? btn(busy ? 'Working...' : 'Activate', '#2e7d32', () => handleActivate(u.id), busy)
                            : btn(busy ? 'Working...' : 'Suspend',  '#c62828', () => handleSuspend(u.id), busy)
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ ...td, textAlign: 'center', color: '#888', padding: 20 }}>
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
