import React from 'react';
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
} from 'recharts';

interface LineChartProps {
  data: { name: string; value: number }[];
  size?: number;
  color?: string;
}

export const LineChart: React.FC<LineChartProps> = ({ data, size = 250, color = '#8B5CF6' }) => {
  return (
    <div style={{ width: '100%', height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A3347" vertical={false} />
          <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
          <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
          <RechartsTooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #2A3347', borderRadius: '8px' }}
            labelStyle={{ color: '#F1F5F9', fontWeight: 'bold' }}
            itemStyle={{ color: '#6366F1' }}
          />
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} dot={{ fill: color, r: 4 }} />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LineChart;
