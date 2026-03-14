import React, { useState, useEffect } from 'react';
import { createTransaction, validateTransaction, getMyTransactions } from '../services/transactions';
import { useAuth } from '../hooks/useAuth';
import { useRateLimit } from '../hooks/useRateLimit';
import { parseApiError } from '../utils/apiError';

const Transactions = () => {
  const { token } = useAuth();
  const { cooldown, startCooldown, isLimited } = useRateLimit(15);
  const [form, setForm] = useState({ usd_amount: '', lbp_amount: '', usd_to_lbp: true });
  const [validation, setValidation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    if (!token) return;
    getMyTransactions(token)
      .then(setTransactions)
      .catch(() => setTransactions([]));
  }, [token, success]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setValidation('');
  };

  const handleValidate = async () => {
    setValidation('');
    setError('');
    if (Number(form.usd_amount) <= 0 || Number(form.lbp_amount) <= 0) {
      setValidation('Amounts must be greater than zero.');
      return;
    }
    try {
      const res = await validateTransaction(token, {
        usd_amount: Number(form.usd_amount),
        lbp_amount: Number(form.lbp_amount),
        usd_to_lbp: form.usd_to_lbp
      });
      setValidation(res.message);
    } catch (err) {
      setValidation(err.response?.data?.error || 'Validation failed');
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (Number(form.usd_amount) <= 0 || Number(form.lbp_amount) <= 0) {
      setError('Amounts must be greater than zero.');
      return;
    }
    setError(''); setSuccess(''); setLoading(true);
    try {
      await createTransaction(token, {
        usd_amount: Number(form.usd_amount),
        lbp_amount: Number(form.lbp_amount),
        usd_to_lbp: form.usd_to_lbp
      });
      setSuccess('Transaction created!');
      setForm({ usd_amount: '', lbp_amount: '', usd_to_lbp: true });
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
      <h1>Transactions</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="number"
          name="usd_amount"
          placeholder="USD Amount"
          value={form.usd_amount}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="lbp_amount"
          placeholder="LBP Amount"
          value={form.lbp_amount}
          onChange={handleChange}
          required
        />
        <label>
          <input
            type="checkbox"
            name="usd_to_lbp"
            checked={form.usd_to_lbp}
            onChange={handleChange}
          />
          USD→LBP (uncheck for LBP→USD)
        </label>
        <button type="button" onClick={handleValidate} disabled={loading}>Validate</button>
        <button type="submit" disabled={loading || isLimited}>
          {isLimited ? `Wait ${cooldown}s...` : loading ? 'Submitting...' : 'Submit'}
        </button>
      </form>
      {validation && <div style={{ color: 'blue' }}>{validation}</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {success && <div style={{ color: 'green' }}>{success}</div>}
      <h2>My Transactions</h2>
      {transactions.length === 0
        ? <p style={{ color: '#aaa' }}>No transactions yet.</p>
        : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '4px 8px' }}>Date</th>
                <th style={{ textAlign: 'left', padding: '4px 8px' }}>USD</th>
                <th style={{ textAlign: 'left', padding: '4px 8px' }}>LBP</th>
                <th style={{ textAlign: 'left', padding: '4px 8px' }}>Direction</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((txn, i) => {
                const id = txn.id ?? txn.transaction_id ?? i;
                const date = txn.added_date ?? txn.date ?? txn.created_at ?? '—';
                const usdToLbp = txn.usd_to_lbp ?? txn.direction === 'usd_to_lbp';
                return (
                  <tr key={id} style={{ borderTop: '1px solid #333' }}>
                    <td style={{ padding: '4px 8px' }}>{date}</td>
                    <td style={{ padding: '4px 8px' }}>{txn.usd_amount}</td>
                    <td style={{ padding: '4px 8px' }}>{txn.lbp_amount}</td>
                    <td style={{ padding: '4px 8px' }}>{usdToLbp ? 'USD→LBP' : 'LBP→USD'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )
      }
    </div>
  );
};

export default Transactions;
