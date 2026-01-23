import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { TopProductsChartData } from '~/lib/types/market-analysis';

interface TopProductsChartProps {
  data: TopProductsChartData;
  height?: number;
}

export function TopProductsChart({ data, height = 300 }: TopProductsChartProps) {
  const chartData = data.products.map(product => ({
    name: product.productName,
    revenue: product.revenue,
    volume: product.volume,
    transactions: product.transactionCount,
  }));

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">أفضل المنتجات حسب الإيرادات</h3>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart 
          data={chartData} 
          layout="vertical"
          margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            type="number"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
          />
          <YAxis 
            type="category"
            dataKey="name"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            width={90}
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
          <Bar dataKey="revenue" fill="#10b981" name="الإيرادات (ل.س)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
