import type { Route } from "./+types/reports";
import { useState, useEffect } from "react";
import { PageLayout } from "../components/PageLayout";
import {
  getSalesReport,
  getSalesByProduct,
  getSalesByCategory,
  getUserActivityReport,
  getProductPerformanceReport,
  getAuctionActivityReport,
  getTenderActivityReport,
  getRevenueReport,
  getTransportActivityReport,
  type ReportFilters,
} from "../lib/services/reports";
import { DocumentChartBarIcon, CalendarIcon } from "@heroicons/react/24/outline";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Reports - Rizaq" },
    {
      name: "description",
      content: "Comprehensive reports and analytics for the agricultural marketplace",
    },
  ];
}

type ReportType =
  | "sales"
  | "sales-by-product"
  | "sales-by-category"
  | "user-activity"
  | "product-performance"
  | "auction-activity"
  | "tender-activity"
  | "revenue"
  | "transport-activity";

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState<ReportType>("sales");
  const [filters, setFilters] = useState<ReportFilters>({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReport();
  }, [selectedReport, filters]);

  const loadReport = async () => {
    setLoading(true);
    setError(null);
    try {
      let result;
      switch (selectedReport) {
        case "sales":
          result = await getSalesReport(filters);
          break;
        case "sales-by-product":
          result = await getSalesByProduct(filters);
          break;
        case "sales-by-category":
          result = await getSalesByCategory(filters);
          break;
        case "user-activity":
          result = await getUserActivityReport(filters);
          break;
        case "product-performance":
          result = await getProductPerformanceReport(filters);
          break;
        case "auction-activity":
          result = await getAuctionActivityReport(filters);
          break;
        case "tender-activity":
          result = await getTenderActivityReport(filters);
          break;
        case "revenue":
          result = await getRevenueReport(filters);
          break;
        case "transport-activity":
          result = await getTransportActivityReport(filters);
          break;
        default:
          result = null;
      }
      setData(result);
    } catch (err: any) {
      setError(err.message || "Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  const reportTypes: Array<{ id: ReportType; name: string; description: string }> = [
    { id: "sales", name: "تقرير المبيعات", description: "نظرة شاملة على المبيعات" },
    {
      id: "sales-by-product",
      name: "المبيعات حسب المنتج",
      description: "أداء المبيعات لكل منتج",
    },
    {
      id: "sales-by-category",
      name: "المبيعات حسب الفئة",
      description: "توزيع المبيعات عبر الفئات",
    },
    {
      id: "user-activity",
      name: "نشاط المستخدمين",
      description: "نشاط المستخدمين الجدد والنشطين",
    },
    {
      id: "product-performance",
      name: "أداء المنتجات",
      description: "مقاييس أداء المبيعات لكل منتج",
    },
    {
      id: "auction-activity",
      name: "نشاط المزادات",
      description: "نشاط إنشاء المزادات والمزادات المكتملة",
    },
    {
      id: "tender-activity",
      name: "نشاط المناقصات",
      description: "نشاط إنشاء المناقصات والمناقصات المكتملة",
    },
    {
      id: "revenue",
      name: "تقرير الإيرادات",
      description: "الإيرادات الإجمالية مع مرور الوقت",
    },
    {
      id: "transport-activity",
      name: "نشاط النقل",
      description: "نشاط طلبات النقل والرحلات المكتملة",
    },
  ];

  return (
    <PageLayout showSidebar={false}>
      <div className="max-w-7xl mx-auto" style={{ direction: "rtl" }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">التقارير</h1>
          <p className="text-lg text-gray-600">تقارير شاملة وتحليلات للسوق الزراعي</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Report Types */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-4 sticky top-6">
              <h2 className="text-lg font-semibold mb-4">أنواع التقارير</h2>
              <div className="space-y-2">
                {reportTypes.map((report) => (
                  <button
                    key={report.id}
                    onClick={() => setSelectedReport(report.id)}
                    className={`w-full text-right p-3 rounded-lg transition-colors ${
                      selectedReport === report.id
                        ? "bg-blue-600 text-white"
                        : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <div className="font-medium">{report.name}</div>
                    <div className="text-xs mt-1 opacity-75">{report.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <CalendarIcon className="h-5 w-5 text-gray-500" />
                <h2 className="text-lg font-semibold">الفلاتر</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    تاريخ البداية
                  </label>
                  <input
                    type="date"
                    value={filters.startDate || ""}
                    onChange={(e) =>
                      setFilters({ ...filters, startDate: e.target.value || undefined })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    تاريخ النهاية
                  </label>
                  <input
                    type="date"
                    value={filters.endDate || ""}
                    onChange={(e) =>
                      setFilters({ ...filters, endDate: e.target.value || undefined })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    معرف المنتج (اختياري)
                  </label>
                  <input
                    type="number"
                    value={filters.productId || ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        productId: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                    placeholder="أدخل معرف المنتج"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المحافظة (اختياري)
                  </label>
                  <input
                    type="text"
                    value={filters.governorate || ""}
                    onChange={(e) =>
                      setFilters({ ...filters, governorate: e.target.value || undefined })
                    }
                    placeholder="أدخل اسم المحافظة"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Report Content */}
            <div className="bg-white rounded-lg shadow p-6">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">جاري تحميل التقرير...</p>
                  </div>
                </div>
              ) : error ? (
                <div className="text-center py-12">
                  <p className="text-red-600 mb-4">{error}</p>
                  <button
                    onClick={loadReport}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : data ? (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <DocumentChartBarIcon className="h-6 w-6 text-blue-600" />
                    <h2 className="text-xl font-semibold">
                      {reportTypes.find((r) => r.id === selectedReport)?.name}
                    </h2>
                  </div>
                  <ReportDisplay data={data} reportType={selectedReport} />
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500">لا توجد بيانات للعرض</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

interface ReportDisplayProps {
  data: any;
  reportType: ReportType;
}

function ReportDisplay({ data, reportType }: ReportDisplayProps) {
  // Handle different report types and display accordingly
  if (Array.isArray(data)) {
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {Object.keys(data[0] || {}).map((key) => (
                <th
                  key={key}
                  className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase"
                >
                  {key}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((row: any, idx: number) => (
              <tr key={idx}>
                {Object.values(row).map((value: any, colIdx: number) => (
                  <td key={colIdx} className="px-4 py-3 text-sm text-gray-900">
                    {typeof value === "number"
                      ? value.toLocaleString()
                      : value?.toString() || "-"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Handle object data
  return (
    <div className="space-y-4">
      {Object.entries(data).map(([key, value]) => (
        <div key={key} className="border-b pb-4">
          <h3 className="font-semibold text-gray-700 mb-2">{key}</h3>
          {typeof value === "object" && value !== null ? (
            <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
              {JSON.stringify(value, null, 2)}
            </pre>
          ) : (
            <p className="text-gray-900">
              {typeof value === "number" ? value.toLocaleString() : String(value)}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
