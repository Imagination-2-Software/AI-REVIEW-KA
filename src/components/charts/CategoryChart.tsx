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

interface CategoryChartProps {
  data: {
    category: string;
    positive: number;
    neutral: number;
    needsImprovement: number;
  }[];
}

export const CategoryChart: React.FC<CategoryChartProps> = ({ data }) => {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
          <XAxis
            dataKey="category"
            stroke="#94A3B8"
            fontSize={11}
            tickLine={false}
            interval={0}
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
              <span className="text-xs font-semibold text-[#172033] mr-3">{value}</span>
            )}
          />
          <Bar name="Positive" dataKey="positive" fill="#16A34A" radius={[4, 4, 0, 0]} />
          <Bar name="Neutral" dataKey="neutral" fill="#64748B" radius={[4, 4, 0, 0]} />
          <Bar name="Needs Improvement" dataKey="needsImprovement" fill="#E11D48" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
