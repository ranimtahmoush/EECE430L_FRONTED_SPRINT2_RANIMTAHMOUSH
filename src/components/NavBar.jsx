import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const BASE = '/ranim-tahmoush';

const DIRECT_LINKS = [
  { to: `${BASE}/dashboard`, label: 'Dashboard' },
  { to: `${BASE}/marketplace`, label: 'Marketplace' },
  { to: `${BASE}/transactions`, label: 'Transactions' },
  { to: `${BASE}/alerts`, label: 'Alerts' },
  { to: `${BASE}/notifications`, label: 'Notifications' },
  { to: `${BASE}/graph`, label: 'Graph' },
  { to: `${BASE}/export`, label: 'Export CSV' },
  { to: `${BASE}/preferences`, label: 'Preferences' },
  { to: `${BASE}/logout`, label: 'Logout' },
];

const WATCHLIST_MENU = [
  { to: `${BASE}/watchlist`, label: 'List' },
  { to: `${BASE}/watchlist/add`, label: 'Add Item' },
  { to: `${BASE}/watchlist/remove`, label: 'Remove Item' },
];

const ADMIN_MENU = [
  { to: `${BASE}/admin`, label: 'Overview' },
  { to: `${BASE}/admin/system-stats`, label: 'System Stats' },
  { to: `${BASE}/admin/users`, label: 'Users' },
  { to: `${BASE}/admin/audit-logs`, label: 'Audit Logs' },
  { to: `${BASE}/admin/data-quality`, label: 'Data Quality' },
  { to: `${BASE}/admin/backup`, label: 'Backup' },
];

const linkStyle = (active) => ({
  color: active ? '#fff' : 'rgba(255,255,255,0.72)',
  textDecoration: 'none',
  fontWeight: active ? 600 : 400,
  fontSize: 13,
  padding: '6px 10px',
  borderRadius: 4,
  background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
});

const dropdownSummaryStyle = (active) => ({
  ...linkStyle(active),
  listStyle: 'none',
  cursor: 'pointer',
  userSelect: 'none',
});

const dropdownMenuStyle = {
  position: 'absolute',
  top: '100%',
  left: 0,
  marginTop: 6,
  minWidth: 170,
  background: '#0d1b2a',
  border: '1px solid rgba(255,255,255,0.2)',
  borderRadius: 6,
  boxShadow: '0 8px 18px rgba(0,0,0,0.35)',
  display: 'grid',
  padding: 6,
  zIndex: 700,
};

const dropdownItemStyle = (active) => ({
  color: active ? '#fff' : 'rgba(255,255,255,0.82)',
  textDecoration: 'none',
  fontSize: 13,
  padding: '6px 8px',
  borderRadius: 4,
  background: active ? 'rgba(79,195,247,0.22)' : 'transparent',
  whiteSpace: 'nowrap',
});

const NavBar = () => {
  const { token, displayName, userRole } = useAuth();
  const location = useLocation();
  const isAdmin = userRole === 'admin';

  if (!token) return null;

  const isPathActive = (to) => location.pathname === to;
  const isAnyPathActive = (paths) => paths.some((to) => location.pathname.startsWith(to));

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 500,
      background: '#1565c0',
      padding: '0 24px',
      height: 52,
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
    }}>
      <span style={{ color: '#fff', fontWeight: 700, fontSize: 16, marginRight: 16, whiteSpace: 'nowrap' }}>
        💱 ExchangeApp
      </span>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', flex: 1 }}>
        {DIRECT_LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            style={linkStyle(isPathActive(link.to))}
          >
            {link.label}
          </Link>
        ))}

        <details style={{ position: 'relative' }}>
          <summary style={dropdownSummaryStyle(isAnyPathActive(WATCHLIST_MENU.map((item) => item.to)))}>
            Watchlist ▾
          </summary>
          <div style={dropdownMenuStyle}>
            {WATCHLIST_MENU.map((item) => (
              <Link key={item.to} to={item.to} style={dropdownItemStyle(isPathActive(item.to))}>
                {item.label}
              </Link>
            ))}
          </div>
        </details>

        {isAdmin && (
          <details style={{ position: 'relative' }}>
            <summary style={dropdownSummaryStyle(isAnyPathActive(ADMIN_MENU.map((item) => item.to)))}>
              ⚙ Admin ▾
            </summary>
            <div style={dropdownMenuStyle}>
              {ADMIN_MENU.map((item) => (
                <Link key={item.to} to={item.to} style={dropdownItemStyle(isPathActive(item.to))}>
                  {item.label}
                </Link>
              ))}
            </div>
          </details>
        )}
      </div>
      {displayName && (
        <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, whiteSpace: 'nowrap' }}>
          👤 {displayName}
        </span>
      )}
    </nav>
  );
};

export default NavBar;
