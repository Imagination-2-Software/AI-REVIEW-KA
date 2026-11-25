import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface QRPerformanceChartProps {
  data: {
    name: string;
    code: string;
    scans: number;
    submissions: number;
    conversion: number;
  }[];
}

export const QRPerformanceChart: React.FC<QRPerformanceChartProps> = ({ data }) => {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#94A3B8"
            fontSize={11}
            tickLine={false}
            tickFormatter={(val) => (val.length > 14 ? `${val.slice(0, 12)}…` : val)}
            axisLine={{ stroke: '#E5EAF1' }}
          />
          <YAxis
            stroke="#94A3B8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E5EAF1',
              boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
              fontSize: '12px',
            }}
          />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            formatter={(value) => (
              <span className="text-xs font-semibold text-[#172033] mr-4">{value}</span>
            )}
          />
          <Bar name="Total Scans" dataKey="scans" fill="#142D4E" radius={[4, 4, 0, 0]} />
          <Bar name="Completed Feedback" dataKey="submissions" fill="#2563EB" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
