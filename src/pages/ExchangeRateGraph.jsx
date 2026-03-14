import React, { useEffect, useState } from 'react';
import { getTrends } from '../services/analytics';
import { useAuth } from '../hooks/useAuth';
import LineChart from '../components/LineChart';
import { parseApiError } from '../utils/apiError';

const ExchangeRateGraph = () => {
  const { token, prefs } = useAuth();
  const [trends, setTrends] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [direction, setDirection] = useState('usd_to_lbp');
  const [graphInterval, setGraphInterval] = useState('day');

  // Apply preference defaults when prefs load
  useEffect(() => {
    if (prefs?.analytics_days) setDays(Number(prefs.analytics_days));
    if (prefs?.default_direction) setDirection(prefs.default_direction);
    if (prefs?.graph_interval) setGraphInterval(prefs.graph_interval);
  }, [prefs?.analytics_days, prefs?.default_direction, prefs?.graph_interval]);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    setError('');
    getTrends(token, days, graphInterval)
      .then(setTrends)
      .catch(err => setError(parseApiError(err).msg))
      .finally(() => setLoading(false));
  }, [token, days, graphInterval]);

  let data = [];
  if (trends) {
    data = direction === 'usd_to_lbp' ? trends.usd_to_lbp_trend : trends.lbp_to_usd_trend;
  }

  return (
    <div>
      <h1>Exchange Rate Graph</h1>
      <label>
        Days:
        <input type="number" min={1} max={90} value={days} onChange={e => setDays(e.target.value)} />
      </label>
      <label>
        Graph Interval:
        <select value={graphInterval} onChange={e => setGraphInterval(e.target.value)}>
          <option value="hour">Hour</option>
          <option value="day">Day</option>
        </select>
      </label>
      <label>
        Direction:
        <select value={direction} onChange={e => setDirection(e.target.value)}>
          <option value="usd_to_lbp">USD→LBP</option>
          <option value="lbp_to_usd">LBP→USD</option>
        </select>
      </label>
      {loading && <div>Loading graph...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <LineChart data={data} />
    </div>
  );
};

export default ExchangeRateGraph;
