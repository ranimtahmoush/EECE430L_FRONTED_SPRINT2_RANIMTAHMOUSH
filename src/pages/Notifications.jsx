import React, { useEffect, useState, useCallback } from 'react';
import { getNotifications, markRead, markAllRead, deleteNotification } from '../services/notifications';
import { getTriggeredAlerts } from '../services/alerts';
import { useAuth } from '../hooks/useAuth';

// Determine notification category from message or type field
const getCategory = (n) => {
  const type = (n.type ?? n.notification_type ?? '').toLowerCase();
  const msg  = (n.message ?? n.body ?? '').toLowerCase();
  if (type.includes('alert') || msg.includes('alert') || msg.includes('rate') || msg.includes('threshold'))
    return 'alert';
  if (type.includes('offer') || type.includes('trade') || msg.includes('offer') || msg.includes('accept') || msg.includes('cancel'))
    return 'offer';
  if (type.includes('transaction') || msg.includes('transaction') || msg.includes('transfer'))
    return 'transaction';
  return 'system';
};

const CATEGORY_META = {
  alert:       { label: '🔔 Alert Triggered',     color: '#f59e0b' },
  offer:       { label: '🤝 Offer Update',         color: '#3b82f6' },
  transaction: { label: '💸 Transaction',          color: '#10b981' },
  system:      { label: '⚙️ System',               color: '#8b5cf6' },
};

const Notifications = () => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter]               = useState('all'); // all | unread | alert | offer | transaction
  const [error, setError]                 = useState('');
  const [busy, setBusy]                   = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    // Fetch backend notifications AND triggered alerts in parallel
    const [notifs, triggered] = await Promise.all([
      getNotifications(token).catch(() => []),
      getTriggeredAlerts(token).catch(() => []),
    ]);

    // Convert triggered alerts into notification-shaped objects
    const existingIds = new Set(notifs.map(n => String(n.id ?? n.notification_id)));
    const alertNotifs = triggered
      .filter(a => {
        // Skip if already represented in real notifications
        const alertId = `alert-${a.id ?? a.alert_id}`;
        return !existingIds.has(alertId);
      })
      .map(a => {
        const dir    = a.direction ?? 'above';
        const rate   = a.target_rate ?? a.rate ?? '';
        const atype  = (a.alert_type ?? 'rate').replace('_', ' ');
        const ts     = a.triggered_at ?? a.updated_at ?? a.created_at ?? null;
        return {
          id:         `alert-${a.id ?? a.alert_id}`,
          type:       'alert',
          message:    `🔔 Alert triggered: ${atype} rate went ${dir} ${rate}`,
          created_at: ts,
          read:       a.acknowledged ?? a.read ?? false,
          _synthetic: true, // mark as not deletable from /notifications
        };
      });

    // Merge: real notifications first, then synthetic alert entries
    setNotifications([...notifs, ...alertNotifs]);
  }, [token]);

  // Initial load + auto-refresh every 30 s
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleMarkRead = async (id) => {
    setError('');
    const notif = notifications.find(n => (n.id ?? n.notification_id) === id);
    // Synthetic entries have no backend record — mark locally only
    if (notif?._synthetic) {
      setNotifications(prev =>
        prev.map(n => (n.id ?? n.notification_id) === id ? { ...n, read: true, is_read: true } : n)
      );
      return;
    }
    try {
      await markRead(token, id);
      setNotifications(prev =>
        prev.map(n => (n.id ?? n.notification_id) === id ? { ...n, read: true, is_read: true } : n)
      );
    } catch {
      setError('Failed to mark as read.');
    }
  };

  const handleMarkAllRead = async () => {
    setError(''); setBusy(true);
    try {
      await markAllRead(token);
      setNotifications(prev => prev.map(n => ({ ...n, read: true, is_read: true })));
    } catch {
      // Fallback: mark each individually
      const unread = notifications.filter(n => !(n.read ?? n.is_read));
      await Promise.allSettled(unread.map(n => markRead(token, n.id ?? n.notification_id)));
      setNotifications(prev => prev.map(n => ({ ...n, read: true, is_read: true })));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id, synthetic) => {
    setError('');
    // Synthetic alert-notifications can only be hidden locally (no backend record)
    if (synthetic) {
      setNotifications(prev => prev.filter(n => (n.id ?? n.notification_id) !== id));
      return;
    }
    try {
      await deleteNotification(token, id);
      setNotifications(prev => prev.filter(n => (n.id ?? n.notification_id) !== id));
    } catch {
      setError('Failed to delete notification.');
    }
  };

  const unreadCount = notifications.filter(n => !(n.read ?? n.is_read)).length;

  const visible = notifications.filter(n => {
    if (filter === 'unread') return !(n.read ?? n.is_read);
    if (filter === 'all') return true;
    return getCategory(n) === filter;
  });

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>
          Notifications
          {unreadCount > 0 && (
            <span style={{
              marginLeft: 10, background: '#ef4444', color: '#fff',
              borderRadius: 12, padding: '2px 9px', fontSize: 13, fontWeight: 700,
              verticalAlign: 'middle'
            }}>{unreadCount}</span>
          )}
        </h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={fetchNotifications} title="Refresh">
            ↻ Refresh
          </button>
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} disabled={busy}>
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['all', 'unread', 'alert', 'offer', 'transaction'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '4px 14px',
              borderRadius: 20,
              border: filter === f ? '2px solid #3b82f6' : '2px solid #444',
              background: filter === f ? '#3b82f6' : 'transparent',
              color: '#fff',
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {error && <div style={{ color: '#ef4444', marginBottom: 8 }}>{error}</div>}

      {visible.length === 0 ? (
        <p style={{ color: '#888' }}>{filter === 'all' ? 'No notifications.' : `No ${filter} notifications.`}</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visible.map(n => {
            const id       = n.id ?? n.notification_id;
            const isRead   = n.read ?? n.is_read ?? false;
            const isSynth  = !!n._synthetic;
            const cat      = getCategory(n);
            const meta     = CATEGORY_META[cat];
            const message  = n.message ?? n.body ?? n.title ?? '(no message)';
            const dateRaw  = n.created_at ?? n.timestamp ?? n.date ?? '';
            const dateStr  = dateRaw ? new Date(dateRaw).toLocaleString() : '';
            return (
              <div
                key={id}
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '12px 16px',
                  borderRadius: 8,
                  background: isRead ? '#1a1a1a' : '#1e293b',
                  borderLeft: `4px solid ${meta.color}`,
                  opacity: isRead ? 0.7 : 1,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{
                      fontSize: 11, fontWeight: 700, color: meta.color,
                      background: meta.color + '22', borderRadius: 4, padding: '1px 7px',
                    }}>
                      {meta.label}
                    </span>
                    {!isRead && (
                      <span style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: '#3b82f6', display: 'inline-block'
                      }} />
                    )}
                  </div>
                  <div style={{ fontSize: 15 }}>{message}</div>
                  {dateStr && <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>{dateStr}</div>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                  {!isRead && (
                    <button
                      onClick={() => handleMarkRead(id)}
                      style={{ fontSize: 12, padding: '3px 10px' }}
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(id, isSynth)}
                    style={{ fontSize: 12, padding: '3px 10px', color: '#ef4444' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
