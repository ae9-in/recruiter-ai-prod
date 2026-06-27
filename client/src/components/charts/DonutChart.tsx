import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend } from 'recharts';

interface DonutChartProps {
  data: { name: string; value: number }[];
  size?: number;
}

const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#6366F1'];

export const DonutChart: React.FC<DonutChartProps> = ({ data, size = 250 }) => {
  return (
    <div style={{ width: '100%', height: size }} className="flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius="60%"
            outerRadius="80%"
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#111827" strokeWidth={2} />
            ))}
          </Pie>
          <RechartsTooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #2A3347', borderRadius: '8px' }}
            labelStyle={{ color: '#F1F5F9' }}
            itemStyle={{ color: '#F1F5F9' }}
          />
          <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DonutChart;
