import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { MarketShareChartData } from '~/lib/types/market-analysis';

interface MarketShareChartProps {
  data: MarketShareChartData;
  height?: number;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6', '#f97316', '#6366f1'];

export function MarketShareChart({ data, height = 300 }: MarketShareChartProps) {
  const chartData = data.items.map(item => ({
    name: item.productName,
    value: item.value,
    percentage: item.percentage,
    category: item.category,
  }));

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">حصة السوق حسب المنتج</h3>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percentage }) => `${name}: ${percentage.toFixed(1)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number, name: string, props: any) => [
              `${value.toLocaleString()} ل.س (${props.payload.percentage.toFixed(1)}%)`,
              'القيمة'
            ]}
            contentStyle={{ 
              backgroundColor: '#1f2937', 
              border: 'none', 
              borderRadius: '8px',
              color: '#fff'
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-4 text-center text-sm text-gray-600">
        إجمالي القيمة: {data.totalValue.toLocaleString()} ل.س
      </div>
    </div>
  );
}
