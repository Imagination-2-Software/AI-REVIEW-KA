import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';

interface RatingDistChartProps {
  data: {
    stars: string;
    count: number;
    percentage: number;
    color: string;
  }[];
}

export const RatingDistChart: React.FC<RatingDistChartProps> = ({ data }) => {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 10, right: 20, left: 20, bottom: 0 }}
        >
          <XAxis
            type="number"
            stroke="#94A3B8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="stars"
            stroke="#172033"
            fontSize={12}
            fontWeight={600}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E5EAF1',
              boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
              fontSize: '12px',
            }}
            formatter={(value: any, _name: any, item: any) => [
              `${value} ratings (${item.payload.percentage}%)`,
              'Count',
            ]}
          />
          <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
