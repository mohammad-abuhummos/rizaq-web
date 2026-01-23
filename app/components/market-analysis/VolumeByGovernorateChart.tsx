import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import type { VolumeByGovernorateChartData } from '~/lib/types/market-analysis';

interface VolumeByGovernorateChartProps {
  data: VolumeByGovernorateChartData;
  height?: number;
  chartType?: 'bar' | 'pie';
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export function VolumeByGovernorateChart({ data, height = 300, chartType = 'bar' }: VolumeByGovernorateChartProps) {
  const chartData = data.data.map(item => ({
    name: `محافظة ${item.category}`,
    value: item.value,
    category: item.category,
  }));

  if (chartType === 'pie') {
    return (
      <div className="w-full bg-white rounded-lg p-4 shadow-sm">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          {data.productName ? `حجم المبيعات حسب المحافظة - ${data.productName}` : 'حجم المبيعات حسب المحافظة'}
        </h3>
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
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number) => [`${value.toLocaleString()} كغ`, '']}
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: 'none', 
                borderRadius: '8px',
                color: '#fff'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        {data.productName ? `حجم المبيعات حسب المحافظة - ${data.productName}` : 'حجم المبيعات حسب المحافظة'}
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="name" 
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            angle={-45}
            textAnchor="end"
            height={80}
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
            formatter={(value: number) => [`${value.toLocaleString()} كغ`, '']}
          />
          <Legend />
          <Bar dataKey="value" fill="#10b981" name="حجم المبيعات" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
