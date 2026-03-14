import React, { useState } from 'react';
import { exportTransactions } from '../services/export';
import { useAuth } from '../hooks/useAuth';

const ExportCSV = () => {
  const { token } = useAuth();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const blob = await exportTransactions(token);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'transactions.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      setSuccess('Exported successfully!');
    } catch {
      setError('Export failed or no data to export.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Export Transactions (CSV)</h1>
      <button onClick={handleExport} disabled={loading}>{loading ? 'Exporting...' : 'Export CSV'}</button>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {success && <div style={{ color: 'green' }}>{success}</div>}
    </div>
  );
};

export default ExportCSV;
