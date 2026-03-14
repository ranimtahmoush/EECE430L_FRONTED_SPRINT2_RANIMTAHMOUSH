import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const ADMIN_BASE = '/ranim-tahmoush/admin';

const LINKS = [
  { to: ADMIN_BASE,                    label: '📊 Overview'     },
  { to: `${ADMIN_BASE}/users`,         label: '👥 Users'        },
  { to: `${ADMIN_BASE}/system-stats`,  label: '📈 System Stats' },
  { to: `${ADMIN_BASE}/audit-logs`,    label: '📋 Audit Logs'   },
  { to: `${ADMIN_BASE}/data-quality`,  label: '🔍 Data Quality' },
  { to: `${ADMIN_BASE}/backup`,        label: '💾 Backup'       },
];

const AdminNav = () => {
  const { pathname } = useLocation();
  return (
    <div style={{
      position: 'fixed',
      top: 52,
      left: 0,
      right: 0,
      zIndex: 499,
      background: '#0d1b2a',
      borderBottom: '2px solid #1565c0',
      padding: '0 24px',
      display: 'flex',
      gap: 0,
      boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
    }}>
      {LINKS.map(({ to, label }) => {
        const active = to === ADMIN_BASE
          ? pathname === ADMIN_BASE
          : pathname.startsWith(to);
        return (
          <Link key={to} to={to} style={{
            display: 'inline-block',
            padding: '10px 16px',
            fontSize: 13,
            fontWeight: active ? 600 : 400,
            color: active ? '#4fc3f7' : 'rgba(255,255,255,0.65)',
            textDecoration: 'none',
            borderBottom: active ? '2px solid #4fc3f7' : '2px solid transparent',
            marginBottom: -2,
            whiteSpace: 'nowrap',
          }}>
            {label}
          </Link>
        );
      })}
    </div>
  );
};

export default AdminNav;
