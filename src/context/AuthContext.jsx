import React, { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser } from '../services/auth';

const AuthContext = createContext(null);

const decodeToken = (tk) => {
  try {
    const payload = tk.split('.')[1];
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
};

// Extract role from decoded JWT payload — checks every known field name
const extractRole = (decoded) => {
  if (!decoded) return '';
  const r = decoded.role ?? decoded.user_role ?? decoded.user_type ??
            decoded.type ?? decoded.scope ?? '';
  return String(r).toLowerCase();
};

const getDisplayNameFromUser = (value) => {
  if (!value) return '';
  return String(
    value.display_name ?? value.full_name ?? value.name ?? value.username ?? value.email ?? ''
  );
};

export const AuthProvider = ({ children }) => {
  const [token, setTokenState] = useState(() => localStorage.getItem('jwt_token') || '');
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('jwt_token');
    return stored ? decodeToken(stored) : null;
  });
  const [userRole, setUserRoleState] = useState(() => {
    // Use explicitly stored role first; if missing, re-derive from the JWT
    const stored = localStorage.getItem('user_role');
    if (stored) return stored;
    const tk = localStorage.getItem('jwt_token');
    if (!tk) return '';
    const role = extractRole(decodeToken(tk));
    if (role) localStorage.setItem('user_role', role);
    return role;
  });
  const [displayName, setDisplayNameState] = useState(
    () => localStorage.getItem('display_name') || ''
  );
  const [prefs, setPrefsState] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user_prefs') || 'null') || {}; } catch { return {}; }
  });

  const setToken = (tk, explicitRole) => {
    setTokenState(tk);
    localStorage.setItem('jwt_token', tk);
    const decoded = decodeToken(tk);
    setUser(decoded);
    const role = explicitRole ? String(explicitRole).toLowerCase() : extractRole(decoded);
    setUserRoleState(role);
    localStorage.setItem('user_role', role);
  };

  const setDisplayName = (name) => {
    setDisplayNameState(name);
    localStorage.setItem('display_name', name);
  };

  const setPrefs = (p) => {
    setPrefsState(p);
    localStorage.setItem('user_prefs', JSON.stringify(p));
  };

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const syncUserFromBackend = async () => {
      try {
        const profile = await getCurrentUser(token);
        if (cancelled) return;

        const role = extractRole(profile);
        if (role) {
          setUserRoleState(role);
          localStorage.setItem('user_role', role);
        }

        setUser(profile);

        const backendName = getDisplayNameFromUser(profile);
        if (backendName) {
          setDisplayNameState(backendName);
          localStorage.setItem('display_name', backendName);
        }
      } catch {
        // If profile endpoint fails, keep existing auth state from token/login response.
      }
    };

    syncUserFromBackend();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const clearToken = () => {
    setTokenState('');
    setUser(null);
    setUserRoleState('');
    setDisplayNameState('');
    setPrefsState({});
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('display_name');
    localStorage.removeItem('user_prefs');
  };

  return (
    <AuthContext.Provider value={{ token, setToken, clearToken, user, setUser, userRole, displayName, setDisplayName, prefs, setPrefs }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
