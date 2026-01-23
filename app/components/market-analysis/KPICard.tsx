import type { KpiCard } from '~/lib/types/market-analysis';

interface KPICardProps {
  kpi: KpiCard;
}

export function KPICard({ kpi }: KPICardProps) {
  const isPositive = kpi.trend === 'up';
  const isNegative = kpi.trend === 'down';
  
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-600">{kpi.title}</h3>
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
          isPositive ? 'bg-green-100 text-green-800' :
          isNegative ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {isPositive ? '↑' : isNegative ? '↓' : '→'} {Math.abs(kpi.changePercentage).toFixed(1)}%
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-gray-900">
          {kpi.value.toLocaleString()}
        </span>
        <span className="text-sm text-gray-500">{kpi.unit}</span>
      </div>
      {kpi.comparisonPeriod && (
        <p className="text-xs text-gray-500 mt-2">{kpi.comparisonPeriod}</p>
      )}
    </div>
  );
}
