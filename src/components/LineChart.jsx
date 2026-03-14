import React from 'react';

// Simple SVG line chart for demo (replace with chart.js or recharts for production)
const LineChart = ({ data, width = 600, height = 300, color = '#1976d2' }) => {
  if (!data || data.length === 0) return <div>No data for selected range</div>;
  const minY = Math.min(...data.map(d => d.rate));
  const maxY = Math.max(...data.map(d => d.rate));
  const rangeY = maxY - minY || 1;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - 40) + 20;
    const y = height - 20 - ((d.rate - minY) / rangeY) * (height - 40);
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={width} height={height} style={{background:'#f9f9f9',border:'1px solid #ccc',borderRadius:8}}>
      <polyline fill="none" stroke={color} strokeWidth="2" points={points} />
      <text x="20" y="20" fontSize="12">{minY.toFixed(2)}</text>
      <text x="20" y={height-10} fontSize="12">{maxY.toFixed(2)}</text>
    </svg>
  );
};

export default LineChart;
