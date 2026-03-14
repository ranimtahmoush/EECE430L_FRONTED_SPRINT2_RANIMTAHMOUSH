import React, { useEffect, useState } from 'react';
import { getAlerts, createAlert, deleteAlert } from '../services/alerts';
import { useAuth } from '../hooks/useAuth';

const Alerts = () => {
  const { token } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState({ target_rate: '', alert_type: 'usd_to_lbp', direction: 'above' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAlerts = () => {
    if (!token) return;
    getAlerts(token).then(setAlerts).catch(() => setAlerts([]));
  };

  useEffect(() => {
    fetchAlerts();
    // eslint-disable-next-line
  }, [token, success]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleCreate = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await createAlert(token, {
        target_rate: Number(form.target_rate),
        alert_type: form.alert_type,
        direction: form.direction
      });
      setSuccess('Alert created!');
      setForm({ target_rate: '', alert_type: 'usd_to_lbp', direction: 'above' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create alert');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setSuccess('');
    try {
      await deleteAlert(token, id);
      setSuccess('Alert deleted!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete alert');
    }
  };

  return (
    <div>
      <h1>Alerts</h1>
      <form onSubmit={handleCreate}>
        <input
          type="number"
          name="target_rate"
          placeholder="Target Rate"
          value={form.target_rate}
          onChange={handleChange}
          required
        />
        <select name="alert_type" value={form.alert_type} onChange={handleChange}>
          <option value="usd_to_lbp">USD→LBP</option>
          <option value="lbp_to_usd">LBP→USD</option>
        </select>
        <select name="direction" value={form.direction} onChange={handleChange}>
          <option value="above">Above</option>
          <option value="below">Below</option>
        </select>
        <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Alert'}</button>
      </form>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {success && <div style={{ color: 'green' }}>{success}</div>}
      <h2>My Alerts</h2>
      <ul>
        {alerts.map(alert => (
          <li key={alert.id}>
            {alert.alert_type.toUpperCase()} {alert.direction} {alert.target_rate}
            <button onClick={() => handleDelete(alert.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Alerts;
