import React, { useEffect, useState } from 'react';
import { getPreferences, updatePreferences } from '../services/preferences';
import { useAuth } from '../hooks/useAuth';

const DEFAULTS = {
  analytics_days: '7',
  graph_interval: 'day',
  default_direction: 'usd_to_lbp',
};

const Preferences = () => {
  const { token, prefs: ctxPrefs, setPrefs } = useAuth();
  const [form, setForm] = useState(DEFAULTS);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Populate form from context (already loaded at login) or fetch if missing
  useEffect(() => {
    if (!token) return;
    if (ctxPrefs && Object.keys(ctxPrefs).length > 0) {
      setForm({ ...DEFAULTS, ...ctxPrefs });
    } else {
      getPreferences(token)
        .then(data => { setPrefs(data); setForm({ ...DEFAULTS, ...data }); })
        .catch(() => {});
    }
  }, [token]); // eslint-disable-line

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const saved = await updatePreferences(token, {
        analytics_days: Number(form.analytics_days),
        graph_interval: form.graph_interval,
        default_direction: form.default_direction,
      });
      // Push to context so Dashboard/Graph pick them up immediately
      const merged = { ...form, ...saved };
      setPrefs(merged);
      setSuccess('Preferences saved! They will apply immediately across all pages.');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save preferences.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '24px 16px' }}>
      <h1>Preferences</h1>
      <p style={{ color: '#aaa', marginBottom: 20 }}>
        These settings are loaded at login and applied as defaults on the Dashboard and Graph pages.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Default Analytics Range (days)</span>
          <input
            type="number"
            name="analytics_days"
            min={1} max={90}
            value={form.analytics_days}
            onChange={handleChange}
            style={{ maxWidth: 120 }}
          />
          <small style={{ color: '#888' }}>Used as the default &quot;days&quot; value on Dashboard &amp; Graph.</small>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Default Graph Interval</span>
          <select name="graph_interval" value={form.graph_interval} onChange={handleChange} style={{ maxWidth: 180 }}>
            <option value="hour">Hour</option>
            <option value="day">Day</option>
          </select>
          <small style={{ color: '#888' }}>Granularity of data points shown on the Exchange Rate Graph.</small>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Default Direction</span>
          <select name="default_direction" value={form.default_direction} onChange={handleChange} style={{ maxWidth: 200 }}>
            <option value="usd_to_lbp">USD → LBP</option>
            <option value="lbp_to_usd">LBP → USD</option>
          </select>
          <small style={{ color: '#888' }}>Pre-selected direction on the Graph page.</small>
        </label>

        <button type="submit" disabled={loading} style={{ maxWidth: 180 }}>
          {loading ? 'Saving...' : 'Save Preferences'}
        </button>
      </form>

      {error   && <div style={{ color: '#ef4444', marginTop: 12 }}>{error}</div>}
      {success && <div style={{ color: '#10b981', marginTop: 12 }}>{success}</div>}
    </div>
  );
};

export default Preferences;
