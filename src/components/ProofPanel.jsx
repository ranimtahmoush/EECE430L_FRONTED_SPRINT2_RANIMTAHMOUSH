import React from 'react';
import { useLocation } from 'react-router-dom';

const ProofPanel = () => {
  const location = useLocation();
  const fullName = 'Ranim Tahmoush';
  const [date, setDate] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{
      position: 'fixed',
      top: 60,
      right: 10,
      background: 'rgba(255,255,255,0.95)',
      border: '1px solid #ccc',
      borderRadius: 8,
      padding: '8px 16px',
      fontSize: 14,
      zIndex: 1000,
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
    }}>
      <div><b>Student:</b> {fullName}</div>
      <div><b>Time:</b> {date.toLocaleString()}</div>
      <div><b>Route:</b> {location.pathname}</div>
    </div>
  );
};

export default ProofPanel;
