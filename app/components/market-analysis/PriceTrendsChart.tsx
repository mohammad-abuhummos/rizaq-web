import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { PriceTrendsChartData } from '~/lib/types/market-analysis';

interface PriceTrendsChartProps {
  data: PriceTrendsChartData;
  height?: number;
}

export function PriceTrendsChart({ data, height = 300 }: PriceTrendsChartProps) {
  // Transform data for Recharts
  const chartData = data.averagePrice.map((avg, idx) => ({
    date: new Date(avg.date).toLocaleDateString('ar-SY', { month: 'short', day: 'numeric' }),
    fullDate: avg.date,
    average: avg.value,
    min: data.minPrice[idx]?.value || 0,
    max: data.maxPrice[idx]?.value || 0,
  }));

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        {data.productName ? `اتجاهات الأسعار - ${data.productName}` : 'اتجاهات الأسعار'}
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            tickFormatter={(value) => `${value.toLocaleString()}`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1f2937', 
              border: 'none', 
              borderRadius: '8px',
              color: '#fff'
            }}
            formatter={(value: number) => [`${value.toLocaleString()} ل.س`, '']}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="average" 
            stroke="#10b981" 
            strokeWidth={2}
            name="متوسط السعر"
            dot={{ r: 3 }}
          />
          <Line 
            type="monotone" 
            dataKey="min" 
            stroke="#ef4444" 
            strokeWidth={1.5}
            strokeDasharray="5 5"
            name="أدنى سعر"
            dot={{ r: 2 }}
          />
          <Line 
            type="monotone" 
            dataKey="max" 
            stroke="#3b82f6" 
            strokeWidth={1.5}
            strokeDasharray="5 5"
            name="أعلى سعر"
            dot={{ r: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
