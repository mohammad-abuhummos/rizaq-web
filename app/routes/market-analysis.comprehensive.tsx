import type { Route } from "./+types/market-analysis.comprehensive";
import { useState, useEffect } from "react";
import { PageLayout } from "../components/PageLayout";
import { http } from "../lib/utils/http";
import {
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Comprehensive Market Analysis - Rizaq" },
    {
      name: "description",
      content: "Comprehensive market analysis with volume, price, trends, and supply/demand",
    },
  ];
}

interface ComprehensiveAnalysisData {
  period: {
    startDate: string;
    endDate: string;
    days: number;
  };
  volumeAnalysis: {
    totalVolume: number;
    averageDailyVolume: number;
    volumeByProduct: Array<{
      productId: number;
      productName: string;
      volume: number;
      percentage: number;
    }>;
  };
  priceAnalysis: {
    averagePrice: number;
    minPrice: number;
    maxPrice: number;
    priceVolatility: number;
    pricesByProduct: Array<{
      productId: number;
      productName: string;
      avgPrice: number;
      minPrice: number;
      maxPrice: number;
    }>;
  };
  trendAnalysis: {
    priceDirection: string;
    priceChangePercent: number;
    volumeDirection: string;
    volumeChangePercent: number;
    weeklyTrends: Array<{
      week: number;
      avgPrice: number;
      totalVolume: number;
    }>;
  };
  supplyDemand: {
    totalSupply: number;
    totalDemand: number;
    supplyDemandRatio: number;
    marketBalance: string;
    recommendation: string;
  };
}

export default function ComprehensiveMarketAnalysis() {
  const [data, setData] = useState<ComprehensiveAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    governorate: "",
    productId: "",
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    transactionType: "",
  });

  const loadAnalysis = async () => {
    // Safety check
    if (!filters || !filters.startDate || !filters.endDate) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.governorate) params.append("governorate", filters.governorate);
      if (filters.productId) params.append("productId", filters.productId);
      if (filters.startDate) params.append("startDate", filters.startDate);
      if (filters.endDate) params.append("endDate", filters.endDate);
      if (filters.transactionType) params.append("transactionType", filters.transactionType);

      const response = await http.get<{ success: boolean; data: ComprehensiveAnalysisData }>(
        `/api/MarketAnalysis/comprehensive-analysis?${params.toString()}`
      );
      const result = (response as any)?.data?.data || (response as any)?.data || response;
      setData(result);
    } catch (err: any) {
      setError(err.message || "Failed to load analysis");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.startDate, filters.endDate, filters.governorate, filters.productId, filters.transactionType]);

  return (
    <PageLayout showSidebar={false}>
      <div className="max-w-7xl mx-auto" style={{ direction: "rtl" }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">التحليل الشامل للسوق</h1>
          <p className="text-lg text-gray-600">
            تحليل شامل يشمل الحجم، الأسعار، الاتجاهات، والعرض والطلب
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <CalendarIcon className="h-5 w-5 text-gray-500" />
            <h2 className="text-lg font-semibold">الفلاتر</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                تاريخ البداية
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">تاريخ النهاية</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">المحافظة</label>
              <input
                type="text"
                value={filters.governorate}
                onChange={(e) => setFilters({ ...filters, governorate: e.target.value })}
                placeholder="مثل: Baghdad"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">معرف المنتج</label>
              <input
                type="number"
                value={filters.productId}
                onChange={(e) => setFilters({ ...filters, productId: e.target.value })}
                placeholder="معرف المنتج"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">نوع المعاملة</label>
              <select
                value={filters.transactionType}
                onChange={(e) => setFilters({ ...filters, transactionType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">الكل</option>
                <option value="direct">مباشر</option>
                <option value="auction">مزاد</option>
                <option value="tender">مناقصة</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">جاري تحميل التحليل...</p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={loadAnalysis}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : data && data.period ? (
          <div className="space-y-6">
            {/* Period Info */}
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                الفترة: {new Date(data.period.startDate).toLocaleDateString("ar-EG")} -{" "}
                {new Date(data.period.endDate).toLocaleDateString("ar-EG")} ({data.period.days}{" "}
                يوم)
              </p>
            </div>

            {/* Volume Analysis */}
            {data.volumeAnalysis && (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-2 mb-4">
                <ChartBarIcon className="h-6 w-6 text-blue-600" />
                <h2 className="text-xl font-semibold">تحليل الحجم</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <MetricCard
                  title="إجمالي الحجم"
                  value={`${data.volumeAnalysis.totalVolume?.toLocaleString() || 0} kg`}
                />
                <MetricCard
                  title="متوسط الحجم اليومي"
                  value={`${data.volumeAnalysis.averageDailyVolume?.toLocaleString() || 0} kg`}
                />
              </div>
              {data.volumeAnalysis.volumeByProduct && data.volumeAnalysis.volumeByProduct.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">الحجم حسب المنتج</h3>
                  <div className="space-y-2">
                    {data.volumeAnalysis.volumeByProduct.map((product) => (
                      <div key={product.productId} className="flex items-center gap-4">
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="font-medium">{product.productName}</span>
                            <span className="text-sm text-gray-600">
                              {product.percentage.toFixed(2)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${product.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <span className="text-sm font-medium">
                          {product.volume.toLocaleString()} kg
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            )}

            {/* Price Analysis */}
            {data.priceAnalysis && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">تحليل الأسعار</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <MetricCard
                  title="متوسط السعر"
                  value={`${data.priceAnalysis.averagePrice?.toFixed(2) || 0} JOD/kg`}
                />
                <MetricCard
                  title="أدنى سعر"
                  value={`${data.priceAnalysis.minPrice?.toFixed(2) || 0} JOD/kg`}
                />
                <MetricCard
                  title="أعلى سعر"
                  value={`${data.priceAnalysis.maxPrice?.toFixed(2) || 0} JOD/kg`}
                />
                <MetricCard
                  title="التقلبات"
                  value={`${data.priceAnalysis.priceVolatility?.toFixed(2) || 0}%`}
                />
              </div>
            </div>
            )}

            {/* Trend Analysis */}
            {data.trendAnalysis && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">تحليل الاتجاهات</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-2">اتجاه السعر</h3>
                  <div className="flex items-center gap-2">
                    {data.trendAnalysis.priceDirection === "increasing" ? (
                      <ArrowTrendingUpIcon className="h-5 w-5 text-green-600" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-5 w-5 text-red-600" />
                    )}
                    <span
                      className={`font-semibold ${
                        data.trendAnalysis.priceDirection === "increasing"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {data.trendAnalysis.priceChangePercent >= 0 ? "+" : ""}
                      {data.trendAnalysis.priceChangePercent?.toFixed(2) || 0}%
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-2">اتجاه الحجم</h3>
                  <div className="flex items-center gap-2">
                    {data.trendAnalysis.volumeDirection === "increasing" ? (
                      <ArrowTrendingUpIcon className="h-5 w-5 text-green-600" />
                    ) : data.trendAnalysis.volumeDirection === "decreasing" ? (
                      <ArrowTrendingDownIcon className="h-5 w-5 text-red-600" />
                    ) : (
                      <span className="text-gray-500">مستقر</span>
                    )}
                    <span
                      className={`font-semibold ${
                        data.trendAnalysis.volumeDirection === "increasing"
                          ? "text-green-600"
                          : data.trendAnalysis.volumeDirection === "decreasing"
                          ? "text-red-600"
                          : "text-gray-600"
                      }`}
                    >
                      {data.trendAnalysis.volumeChangePercent >= 0 ? "+" : ""}
                      {data.trendAnalysis.volumeChangePercent?.toFixed(2) || 0}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Supply & Demand */}
            {data.supplyDemand && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">العرض والطلب</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <MetricCard
                  title="إجمالي العرض"
                  value={`${data.supplyDemand.totalSupply?.toLocaleString() || 0} kg`}
                />
                <MetricCard
                  title="إجمالي الطلب"
                  value={`${data.supplyDemand.totalDemand?.toLocaleString() || 0} kg`}
                />
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">نسبة العرض/الطلب</span>
                  <span className="font-semibold">{data.supplyDemand.supplyDemandRatio?.toFixed(3) || 0}</span>
                </div>
                <div className="mb-2">
                  <span className="font-medium">توازن السوق: </span>
                  <span
                    className={`font-semibold ${
                      data.supplyDemand.marketBalance === "oversupply"
                        ? "text-red-600"
                        : data.supplyDemand.marketBalance === "undersupply"
                        ? "text-green-600"
                        : "text-blue-600"
                    }`}
                  >
                    {data.supplyDemand.marketBalance === "oversupply"
                      ? "فائض في العرض"
                      : data.supplyDemand.marketBalance === "undersupply"
                      ? "نقص في العرض"
                      : "متوازن"}
                  </span>
                </div>
                {data.supplyDemand.recommendation && (
                  <p className="text-sm text-gray-600">{data.supplyDemand.recommendation}</p>
                )}
              </div>
            </div>
            )}
          </div>
        ) : null}
      </div>
    </PageLayout>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
}

function MetricCard({ title, value }: MetricCardProps) {
  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
