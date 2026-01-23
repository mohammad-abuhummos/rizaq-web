import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { TransactionTypeDistributionChartData } from '~/lib/types/market-analysis';

interface TransactionTypeDistributionChartProps {
  data: TransactionTypeDistributionChartData;
  height?: number;
}

const COLORS = {
  direct: '#10b981',
  auction: '#3b82f6',
  tender: '#f59e0b',
};

const TYPE_LABELS = {
  direct: 'مبيعات مباشرة',
  auction: 'مزادات',
  tender: 'مناقصات',
};

export function TransactionTypeDistributionChart({ data, height = 300 }: TransactionTypeDistributionChartProps) {
  const chartData = data.data.map(item => ({
    name: TYPE_LABELS[item.category as keyof typeof TYPE_LABELS] || item.category,
    value: item.value,
    type: item.category,
  }));

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">توزيع المعاملات حسب النوع</h3>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={COLORS[entry.type as keyof typeof COLORS] || '#6b7280'} 
              />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [`${value} معاملة`, '']}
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
        إجمالي المعاملات: {data.totalTransactions.toLocaleString()}
      </div>
    </div>
  );
}
