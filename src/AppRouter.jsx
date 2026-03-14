import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import ProofPanel from './components/ProofPanel';
import NavBar from './components/NavBar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminNav from './components/AdminNav';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminAuditLogs from './pages/AdminAuditLogs';
import AdminDataQuality from './pages/AdminDataQuality';
import AdminBackup from './pages/AdminBackup';
import AdminSystemStats from './pages/AdminSystemStats';
import MarketplaceOffers from './pages/MarketplaceOffers';
import Transactions from './pages/Transactions';
import Watchlist from './pages/Watchlist';
import WatchlistAdd from './pages/WatchlistAdd';
import WatchlistRemove from './pages/WatchlistRemove';
import Alerts from './pages/Alerts';
import Notifications from './pages/Notifications';
import Preferences from './pages/Preferences';
import ExchangeRateGraph from './pages/ExchangeRateGraph';
import ExportCSV from './pages/ExportCSV';
import Logout from './pages/Logout';

const BASE = '/ranim-tahmoush';

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to={`${BASE}/login`} replace />;
};

const ForbiddenPage = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => navigate(`${BASE}/dashboard`, { replace: true }), 3000);
    return () => clearTimeout(t);
  }, [navigate]);
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', minHeight: '65vh', textAlign: 'center', padding: 40,
    }}>
      <div style={{ fontSize: 80, marginBottom: 16 }}>🚫</div>
      <h2 style={{ color: '#ef5350', fontSize: 36, margin: '0 0 12px' }}>403 – Forbidden</h2>
      <p style={{ color: '#aaa', fontSize: 16, margin: '0 0 6px' }}>
        You do not have permission to access this page.
      </p>
      <p style={{ color: '#777', fontSize: 13 }}>Redirecting to dashboard in 3 seconds…</p>
    </div>
  );
};

/* Second header bar — only visible on admin/* routes for admin users */
const AdminNavBar = () => {
  const { userRole } = useAuth();
  const { pathname } = useLocation();
  if (userRole !== 'admin' || !pathname.startsWith(`${BASE}/admin`)) return null;
  return <AdminNav />;
};

/* Wraps admin pages: redirects non-logged users to login, shows 403 + auto-redirect for non-admins */
const AdminRoute = ({ children }) => {
  const { token, userRole } = useAuth();
  if (!token) return <Navigate to={`${BASE}/login`} replace />;
  if (userRole !== 'admin') return <ForbiddenPage />;
  return children;
};

const AppRouter = () => (
  <BrowserRouter>
    <ProofPanel />
    <NavBar />
    <AdminNavBar />
    <div style={{ paddingTop: 52 }}>
      <Routes>
        {/* Public routes */}
        <Route path={`${BASE}/login`}    element={<Login />} />
        <Route path={`${BASE}/register`} element={<Register />} />

        {/* Protected user routes */}
        <Route path={`${BASE}/dashboard`}     element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path={`${BASE}/marketplace`}   element={<ProtectedRoute><MarketplaceOffers /></ProtectedRoute>} />
        <Route path={`${BASE}/transactions`}  element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
        <Route path={`${BASE}/watchlist`}     element={<ProtectedRoute><Watchlist /></ProtectedRoute>} />
        <Route path={`${BASE}/watchlist/add`} element={<ProtectedRoute><WatchlistAdd /></ProtectedRoute>} />
        <Route path={`${BASE}/watchlist/remove`} element={<ProtectedRoute><WatchlistRemove /></ProtectedRoute>} />
        <Route path={`${BASE}/alerts`}        element={<ProtectedRoute><Alerts /></ProtectedRoute>} />
        <Route path={`${BASE}/notifications`} element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path={`${BASE}/preferences`}   element={<ProtectedRoute><Preferences /></ProtectedRoute>} />
        <Route path={`${BASE}/graph`}         element={<ProtectedRoute><ExchangeRateGraph /></ProtectedRoute>} />
        <Route path={`${BASE}/export`}        element={<ProtectedRoute><ExportCSV /></ProtectedRoute>} />
        <Route path={`${BASE}/logout`}        element={<Logout />} />

        {/* Admin-only routes */}
        <Route path={`${BASE}/admin`}              element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path={`${BASE}/admin/users`}        element={<AdminRoute><AdminUsers /></AdminRoute>} />
        <Route path={`${BASE}/admin/system-stats`} element={<AdminRoute><AdminSystemStats /></AdminRoute>} />
        <Route path={`${BASE}/admin/audit-logs`}   element={<AdminRoute><AdminAuditLogs /></AdminRoute>} />
        <Route path={`${BASE}/admin/data-quality`} element={<AdminRoute><AdminDataQuality /></AdminRoute>} />
        <Route path={`${BASE}/admin/backup`}       element={<AdminRoute><AdminBackup /></AdminRoute>} />

        {/* Redirects */}
        <Route path="/"  element={<Navigate to={`${BASE}/dashboard`} replace />} />
        <Route path="*"  element={<div style={{ padding: 24 }}>404 Not Found</div>} />
      </Routes>
    </div>
  </BrowserRouter>
);

export default AppRouter;
