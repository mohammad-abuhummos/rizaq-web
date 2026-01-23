import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { PriceVolatilityChartData } from '~/lib/types/market-analysis';

interface PriceVolatilityChartProps {
  data: PriceVolatilityChartData;
  height?: number;
}

export function PriceVolatilityChart({ data, height = 300 }: PriceVolatilityChartProps) {
  const chartData = data.data.map(item => ({
    date: new Date(item.date).toLocaleDateString('ar-SY', { month: 'short', day: 'numeric' }),
    fullDate: item.date,
    open: item.open,
    close: item.close,
    high: item.high,
    low: item.low,
    average: item.averagePrice,
    range: item.high - item.low,
  }));

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        {data.productName ? `تقلبات الأسعار - ${data.productName}` : 'تقلبات الأسعار'}
      </h3>
      <div className="mb-2 text-sm text-gray-600">
        التقلب الإجمالي: {data.overallVolatility.toFixed(2)}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
            formatter={(value: number, name: string) => {
              const labels: Record<string, string> = {
                open: 'فتح',
                close: 'إغلاق',
                high: 'أعلى',
                low: 'أدنى',
                average: 'متوسط',
                range: 'النطاق',
              };
              return [`${value.toLocaleString()} ل.س`, labels[name] || name];
            }}
          />
          <Legend />
          <Bar dataKey="range" fill="#f59e0b" name="نطاق السعر" opacity={0.6} />
          <Line 
            type="monotone" 
            dataKey="open" 
            stroke="#10b981" 
            strokeWidth={2}
            name="سعر الفتح"
            dot={{ r: 3 }}
          />
          <Line 
            type="monotone" 
            dataKey="close" 
            stroke="#ef4444" 
            strokeWidth={2}
            name="سعر الإغلاق"
            dot={{ r: 3 }}
          />
          <Line 
            type="monotone" 
            dataKey="average" 
            stroke="#3b82f6" 
            strokeWidth={1.5}
            strokeDasharray="5 5"
            name="المتوسط"
            dot={{ r: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
