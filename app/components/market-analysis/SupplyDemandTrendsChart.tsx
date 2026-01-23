import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { SupplyDemandTrendsChartData } from '~/lib/types/market-analysis';

interface SupplyDemandTrendsChartProps {
  data: SupplyDemandTrendsChartData;
  height?: number;
}

export function SupplyDemandTrendsChart({ data, height = 300 }: SupplyDemandTrendsChartProps) {
  // Combine supply and demand data by date
  const supplyMap = new Map(data.supply.map(item => [item.date, item.value]));
  const demandMap = new Map(data.demand.map(item => [item.date, item.value]));
  
  const allDates = Array.from(new Set([...data.supply.map(s => s.date), ...data.demand.map(d => d.date)]))
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  const chartData = allDates.map(date => ({
    date: new Date(date).toLocaleDateString('ar-SY', { month: 'short', day: 'numeric' }),
    fullDate: date,
    supply: supplyMap.get(date) || 0,
    demand: demandMap.get(date) || 0,
  }));

  return (
    <div className="w-full bg-white rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        {data.productName ? `اتجاهات العرض والطلب - ${data.productName}` : 'اتجاهات العرض والطلب'}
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
            formatter={(value: number) => [`${value.toLocaleString()} كغ`, '']}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="supply" 
            stroke="#3b82f6" 
            strokeWidth={2}
            name="العرض"
            dot={{ r: 3 }}
          />
          <Line 
            type="monotone" 
            dataKey="demand" 
            stroke="#ef4444" 
            strokeWidth={2}
            name="الطلب"
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
