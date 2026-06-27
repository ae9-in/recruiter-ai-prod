import React from 'react';
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
} from 'recharts';

interface BarChartProps {
  data: { name: string; value: number }[];
  size?: number;
  color?: string;
}

export const BarChart: React.FC<BarChartProps> = ({ data, size = 250, color = '#6366F1' }) => {
  return (
    <div style={{ width: '100%', height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3347" vertical={false} />
          <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
          <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
          <RechartsTooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #2A3347', borderRadius: '8px' }}
            labelStyle={{ color: '#F1F5F9', fontWeight: 'bold' }}
            itemStyle={{ color: '#8B5CF6' }}
          />
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BarChart;
