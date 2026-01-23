import type { Route } from "./+types/dashboard";
import { useState, useEffect } from "react";
import { PageLayout } from "../components/PageLayout";
import { getDashboardAutoFill, getRealTimeData } from "../lib/services/dashboard";
import type { DashboardAutoFillResponse, RealTimeDataResponse } from "../lib/services/dashboard";
import {
  ChartBarIcon,
  UserGroupIcon,
  ShoppingBagIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from "@heroicons/react/24/outline";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Dashboard - Rizaq" },
    {
      name: "description",
      content: "Government dashboard with real-time analytics and KPIs",
    },
  ];
}

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardAutoFillResponse['data'] | null>(null);
  const [realTimeData, setRealTimeData] = useState<RealTimeDataResponse['data'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
    loadRealTimeData();

    // Poll real-time data every 10 seconds
    const interval = setInterval(() => {
      loadRealTimeData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await getDashboardAutoFill();
      setDashboardData(data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const loadRealTimeData = async () => {
    try {
      const data = await getRealTimeData();
      setRealTimeData(data);
    } catch (err) {
      console.error("Failed to load real-time data:", err);
    }
  };

  if (loading && !dashboardData) {
    return (
      <PageLayout showSidebar={false}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout showSidebar={false}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={loadDashboardData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!dashboardData) return null;

  const { overview, salesMetrics, topProducts, recentActivity, priceTrends } = dashboardData;

  return (
    <PageLayout showSidebar={false}>
      <div className="max-w-7xl mx-auto" style={{ direction: "rtl" }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">لوحة التحكم</h1>
          <p className="text-lg text-gray-600">نظرة شاملة على نشاط السوق الزراعي</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="إجمالي المستخدمين"
            value={overview.totalUsers.toLocaleString()}
            icon={<UserGroupIcon className="h-8 w-8" />}
            change={overview.newUsersToday}
            changeLabel="مستخدم جديد اليوم"
          />
          <KPICard
            title="المزارع"
            value={overview.totalFarms.toLocaleString()}
            icon={<ChartBarIcon className="h-8 w-8" />}
          />
          <KPICard
            title="المبيعات اليوم"
            value={`${salesMetrics.today.revenue.toLocaleString()} JOD`}
            icon={<CurrencyDollarIcon className="h-8 w-8" />}
            change={salesMetrics.revenueChange}
            changeLabel="مقارنة بالأمس"
            isPercentage
          />
          <KPICard
            title="المعاملات اليوم"
            value={salesMetrics.today.transactions.toLocaleString()}
            icon={<ShoppingBagIcon className="h-8 w-8" />}
            change={salesMetrics.transactionsChange}
            changeLabel="مقارنة بالأمس"
            isPercentage
          />
        </div>

        {/* Sales Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">مقارنة المبيعات</h2>
            <div className="space-y-4">
              <MetricRow
                label="اليوم"
                value={`${salesMetrics.today.revenue.toLocaleString()} JOD`}
                subValue={`${salesMetrics.today.transactions} معاملة`}
              />
              <MetricRow
                label="أمس"
                value={`${salesMetrics.yesterday.revenue.toLocaleString()} JOD`}
                subValue={`${salesMetrics.yesterday.transactions} معاملة`}
              />
              <div className="pt-4 border-t">
                <div className="flex items-center gap-2">
                  {salesMetrics.revenueChange >= 0 ? (
                    <ArrowTrendingUpIcon className="h-5 w-5 text-green-600" />
                  ) : (
                    <ArrowTrendingDownIcon className="h-5 w-5 text-red-600" />
                  )}
                  <span
                    className={`font-semibold ${
                      salesMetrics.revenueChange >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {salesMetrics.revenueChange >= 0 ? "+" : ""}
                    {salesMetrics.revenueChange.toFixed(2)}%
                  </span>
                  <span className="text-gray-600">تغيير في الإيرادات</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Entities */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">الكيانات النشطة</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">المزادات المفتوحة</span>
                <span className="font-semibold text-lg">{overview.openAuctions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">المناقصات المفتوحة</span>
                <span className="font-semibold text-lg">{overview.openTenders}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">القوائم النشطة</span>
                <span className="font-semibold text-lg">{overview.activeListings}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">المخزون الإجمالي</span>
                <span className="font-semibold text-lg">
                  {overview.totalInventory.toLocaleString()} kg
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Products */}
        {topProducts && topProducts.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">أفضل المنتجات</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      المنتج
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      الحجم
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      الإيرادات
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      متوسط السعر
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      المعاملات
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {topProducts.map((product) => (
                    <tr key={product.productId}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {product.nameAr || product.nameEn}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {product.totalVolume.toLocaleString()} kg
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {product.totalRevenue.toLocaleString()} JOD
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {product.avgPrice.toFixed(2)} JOD/kg
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {product.transactions}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {recentActivity && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {recentActivity.auctions && recentActivity.auctions.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4">المزادات الأخيرة</h3>
                <div className="space-y-3">
                  {recentActivity.auctions.slice(0, 5).map((auction: any) => (
                    <div key={auction.id} className="text-sm">
                      <p className="font-medium">{auction.title}</p>
                      <p className="text-gray-500 text-xs">
                        {new Date(auction.createdAt).toLocaleDateString("ar-EG")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recentActivity.tenders && recentActivity.tenders.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4">المناقصات الأخيرة</h3>
                <div className="space-y-3">
                  {recentActivity.tenders.slice(0, 5).map((tender: any) => (
                    <div key={tender.id} className="text-sm">
                      <p className="font-medium">{tender.title}</p>
                      <p className="text-gray-500 text-xs">
                        {new Date(tender.createdAt).toLocaleDateString("ar-EG")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recentActivity.listings && recentActivity.listings.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4">القوائم الأخيرة</h3>
                <div className="space-y-3">
                  {recentActivity.listings.slice(0, 5).map((listing: any) => (
                    <div key={listing.id} className="text-sm">
                      <p className="font-medium">{listing.title}</p>
                      <p className="text-gray-500 text-xs">
                        {new Date(listing.createdAt).toLocaleDateString("ar-EG")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Real-Time Data */}
        {realTimeData && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">البيانات المباشرة</h2>
              <span className="text-sm text-gray-500">
                آخر تحديث: {new Date(realTimeData.timestamp).toLocaleTimeString("ar-EG")}
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {realTimeData.todayStats.newUsers}
                </p>
                <p className="text-sm text-gray-600">مستخدم جديد</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {realTimeData.todayStats.newOrders}
                </p>
                <p className="text-sm text-gray-600">طلب جديد</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {realTimeData.todayStats.totalBids}
                </p>
                <p className="text-sm text-gray-600">مزايدة</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">
                  {realTimeData.todayStats.totalOffers}
                </p>
                <p className="text-sm text-gray-600">عرض</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}

interface KPICardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  change?: number;
  changeLabel?: string;
  isPercentage?: boolean;
}

function KPICard({ title, value, icon, change, changeLabel, isPercentage }: KPICardProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        <div className="text-blue-600">{icon}</div>
      </div>
      <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
      {change !== undefined && changeLabel && (
        <div className="flex items-center gap-2">
          {change >= 0 ? (
            <ArrowTrendingUpIcon className="h-4 w-4 text-green-600" />
          ) : (
            <ArrowTrendingDownIcon className="h-4 w-4 text-red-600" />
          )}
          <span
            className={`text-sm ${
              change >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {isPercentage
              ? `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`
              : change.toLocaleString()}{" "}
            {changeLabel}
          </span>
        </div>
      )}
    </div>
  );
}

interface MetricRowProps {
  label: string;
  value: string;
  subValue?: string;
}

function MetricRow({ label, value, subValue }: MetricRowProps) {
  return (
    <div>
      <div className="flex justify-between items-center">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
      {subValue && <p className="text-sm text-gray-500 text-left mt-1">{subValue}</p>}
    </div>
  );
}
