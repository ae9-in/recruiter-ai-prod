import React from 'react';
import {
  ResponsiveContainer,
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

interface RadarChartProps {
  scores: {
    technical: number;
    communication: number;
    confidence: number;
    relevance: number;
    aptitude: number;
  };
  size?: number;
  name?: string;
}

export const RadarChart: React.FC<RadarChartProps> = ({ scores, size = 300, name = 'Scores' }) => {
  // Map dimensions to Recharts format
  const data = [
    { subject: 'Technical', A: scores.technical, fullMark: 100 },
    { subject: 'Communication', A: scores.communication, fullMark: 100 },
    { subject: 'Confidence', A: scores.confidence, fullMark: 100 },
    { subject: 'Relevance', A: scores.relevance, fullMark: 100 },
    { subject: 'Aptitude', A: scores.aptitude, fullMark: 100 },
  ];

  return (
    <div style={{ width: '100%', height: size }} className="flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsRadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#2A3347" />
          <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={11} tickLine={false} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" fontSize={9} />
          <Radar
            name={name}
            dataKey="A"
            stroke="#6366F1"
            fill="#6366F1"
            fillOpacity={0.25}
          />
        </RechartsRadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarChart;
