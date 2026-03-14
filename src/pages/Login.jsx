import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/auth';
import { getPreferences } from '../services/preferences';
import { useAuth } from '../hooks/useAuth';
import { useRateLimit } from '../hooks/useRateLimit';
import { parseApiError } from '../utils/apiError';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setToken, setDisplayName, setPrefs } = useAuth();
  const { cooldown, startCooldown, isLimited } = useRateLimit(15);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(username, password);
      // Pass explicit role from response body if backend includes it
      const explicitRole = data.role ?? data.user_role ?? data.user_type ?? null;
      setToken(data.token, explicitRole);
      const saved = localStorage.getItem('display_name_' + username);
      setDisplayName(saved || username);
      getPreferences(data.token).then(setPrefs).catch(() => {});
      navigate('/ranim-tahmoush/dashboard');
    } catch (err) {
      const { msg, isRateLimit } = parseApiError(err);
      setError(msg);
      if (isRateLimit) startCooldown();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={loading || isLimited}>
          {isLimited ? `Wait ${cooldown}s...` : loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      {error && <div style={{color:'red'}}>{error}</div>}
      <p>Don't have an account? <Link to="/ranim-tahmoush/register">Register here</Link></p>
    </div>
  );
};

export default Login;
