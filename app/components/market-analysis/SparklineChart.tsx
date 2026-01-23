import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';
import type { SparklineData } from '~/lib/types/market-analysis';

interface SparklineChartProps {
  data: SparklineData;
  height?: number;
  showValue?: boolean;
}

export function SparklineChart({ data, height = 60, showValue = true }: SparklineChartProps) {
  const chartData = data.values.map((value, idx) => ({
    value,
    date: data.dates[idx],
  }));

  const isPositive = data.trend === 'up';
  const isNegative = data.trend === 'down';
  const strokeColor = isPositive ? '#10b981' : isNegative ? '#ef4444' : '#6b7280';

  return (
    <div className="flex items-center gap-3">
      {showValue && (
        <div className="flex flex-col">
          <span className="text-lg font-bold text-gray-900">
            {data.currentValue.toLocaleString()}
          </span>
          <span className={`text-xs font-medium ${
            isPositive ? 'text-green-600' :
            isNegative ? 'text-red-600' :
            'text-gray-600'
          }`}>
            {isPositive ? '+' : ''}{data.changePercentage.toFixed(1)}%
          </span>
        </div>
      )}
      <div className="flex-1" style={{ height }}>
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={chartData}>
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={strokeColor}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: 'none', 
                borderRadius: '4px',
                color: '#fff',
                padding: '4px 8px',
                fontSize: '12px'
              }}
              formatter={(value: number) => value.toLocaleString()}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
