export interface QueryParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ApiEndpoint {
  id: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  path: string;
  title: string;
  description?: string;
  category: string;
  baseUrl?: string;
  queryParameters?: QueryParameter[];
  requestBody?: string;
  responseExample?: string;
  curlExample?: string;
  notes?: string[];
}

const baseUrlMarketAnalysis = "https://localhost:7059/api/MarketAnalysis";
const baseUrlDashboard = "https://localhost:7059/api/gov/dashboard";

export const apiEndpoints: ApiEndpoint[] = [
  // Market Analysis - Data Management
  {
    id: "backfill-sales-transactions",
    method: "POST",
    path: "/backfill/sales-transactions",
    title: "Data Backfill - Sales Transactions",
    description:
      "Populate the SalesTransactions table with historical data from Orders, Auctions, and Tenders. Use this for initial system setup, after database migration, or to refresh historical analytics data.",
    category: "market-analysis",
    baseUrl: baseUrlMarketAnalysis,
    curlExample: `curl -X POST ${baseUrlMarketAnalysis}/backfill/sales-transactions`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          ordersProcessed: 1245,
          auctionsProcessed: 156,
          tendersProcessed: 89,
          totalTransactionsCreated: 1490,
          errors: [],
        },
        message: "Sales transactions backfill completed",
        traceId: "00-abc123-def456-00",
      },
      null,
      2
    ),
    notes: [
      "Use for initial system setup",
      "Run after database migration",
      "Refreshes historical analytics data",
    ],
  },

  // Market Analysis - Comprehensive Analysis
  {
    id: "comprehensive-analysis",
    method: "GET",
    path: "/comprehensive-analysis",
    title: "Comprehensive Market Analysis",
    description:
      "Get complete market overview including volume, price, trends, and supply/demand analysis.",
    category: "market-analysis",
    baseUrl: baseUrlMarketAnalysis,
    queryParameters: [
      {
        name: "governorate",
        type: "string",
        required: false,
        description: 'Optional: "Baghdad", "Basra", etc.',
      },
      {
        name: "productId",
        type: "number",
        required: false,
        description: "Optional: Filter by product",
      },
      {
        name: "startDate",
        type: "string",
        required: false,
        description: "ISO 8601 date",
      },
      {
        name: "endDate",
        type: "string",
        required: false,
        description: "ISO 8601 date",
      },
      {
        name: "transactionType",
        type: "string",
        required: false,
        description: '"direct", "auction", or "tender"',
      },
    ],
    curlExample: `curl -X GET '${baseUrlMarketAnalysis}/comprehensive-analysis?governorate=Baghdad&startDate=2025-10-01&endDate=2025-11-01'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          period: {
            startDate: "2025-10-01T00:00:00Z",
            endDate: "2025-11-01T00:00:00Z",
            days: 31,
          },
          volumeAnalysis: {
            totalVolume: 125450.5,
            averageDailyVolume: 4047.1,
            volumeByProduct: [
              {
                productId: 1,
                productName: "طماطم",
                volume: 45230.0,
                percentage: 36.05,
              },
            ],
          },
          priceAnalysis: {
            averagePrice: 28.5,
            minPrice: 15.0,
            maxPrice: 45.0,
            priceVolatility: 18.5,
          },
          trendAnalysis: {
            priceDirection: "increasing",
            priceChangePercent: 12.5,
            volumeDirection: "stable",
            volumeChangePercent: 2.3,
          },
          supplyDemand: {
            totalSupply: 150000.0,
            totalDemand: 125450.5,
            supplyDemandRatio: 1.196,
            marketBalance: "oversupply",
            recommendation: "Prices may decrease due to excess supply",
          },
        },
        message: "Comprehensive analysis retrieved successfully",
      },
      null,
      2
    ),
  },

  // Chart Endpoints
  {
    id: "price-trends-chart",
    method: "GET",
    path: "/charts/price-trends",
    title: "Price Trends Chart",
    description:
      "Time-series data showing price evolution over time with min/max/average prices. Best for line charts, area charts, and multi-line charts.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    queryParameters: [
      {
        name: "productId",
        type: "number",
        required: false,
        description: "Filter by product",
      },
      {
        name: "governorate",
        type: "string",
        required: false,
        description: "Filter by governorate",
      },
      {
        name: "startDate",
        type: "string",
        required: false,
        description: "ISO 8601 date",
      },
      {
        name: "endDate",
        type: "string",
        required: false,
        description: "ISO 8601 date",
      },
      {
        name: "groupBy",
        type: "string",
        required: false,
        description: '"day" | "week" | "month" (default: "day")',
      },
    ],
    curlExample: `curl -X GET '${baseUrlMarketAnalysis}/charts/price-trends?productId=1&groupBy=week&startDate=2025-10-01&endDate=2025-11-01'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          avgPrices: [
            { date: "2025-10-01", value: 27.5 },
            { date: "2025-10-08", value: 28.2 },
          ],
          minPrices: [
            { date: "2025-10-01", value: 25.0 },
            { date: "2025-10-08", value: 26.0 },
          ],
          maxPrices: [
            { date: "2025-10-01", value: 30.0 },
            { date: "2025-10-08", value: 31.5 },
          ],
          productName: "طماطم",
          governorate: null,
        },
        message: "Price trends chart data retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "volume-by-governorate-chart",
    method: "GET",
    path: "/charts/volume-by-governorate",
    title: "Volume by Governorate Chart",
    description:
      "Sales volume distribution across different governorates. Best for bar charts, horizontal bar charts, pie charts, and map visualizations.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    queryParameters: [
      {
        name: "productId",
        type: "number",
        required: false,
        description: "Filter by product",
      },
      {
        name: "startDate",
        type: "string",
        required: false,
        description: "ISO 8601 date",
      },
    ],
    curlExample: `curl -X GET '${baseUrlMarketAnalysis}/charts/volume-by-governorate?productId=1&startDate=2025-10-01'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          data: [
            { category: "Baghdad", value: 45230.5 },
            { category: "Basra", value: 32150.0 },
            { category: "Nineveh", value: 28900.5 },
          ],
          total: 125451.0,
          productName: "طماطم",
        },
        message: "Volume by governorate chart data retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "transaction-type-distribution-chart",
    method: "GET",
    path: "/charts/transaction-type-distribution",
    title: "Transaction Type Distribution Chart",
    description:
      "Show distribution of sales across direct sales, auctions, and tenders. Best for pie charts and donut charts.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          data: [
            { category: "direct", value: 2500000.0 },
            { category: "auction", value: 850000.0 },
            { category: "tender", value: 350000.0 },
          ],
          total: 3700000.0,
          governorate: null,
        },
        message: "Transaction type distribution chart data retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "sales-heatmap-chart",
    method: "GET",
    path: "/charts/sales-heatmap",
    title: "Sales Heatmap Chart",
    description:
      "Daily sales intensity visualization for an entire year. Best for calendar heatmaps and activity heatmaps.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    queryParameters: [
      {
        name: "productId",
        type: "number",
        required: false,
        description: "Filter by product",
      },
      {
        name: "year",
        type: "number",
        required: false,
        description: "Year (e.g., 2025)",
      },
    ],
    curlExample: `curl -X GET '${baseUrlMarketAnalysis}/charts/sales-heatmap?productId=1&year=2025'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          data: [
            {
              date: "2025-01-01",
              value: 1250.5,
              intensity: 0.35,
            },
            {
              date: "2025-01-02",
              value: 2150.0,
              intensity: 0.6,
            },
          ],
          year: 2025,
          minValue: 0,
          maxValue: 3580.5,
          productName: "طماطم",
        },
        message: "Sales heatmap chart data retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "supply-demand-trends-chart",
    method: "GET",
    path: "/charts/supply-demand-trends",
    title: "Supply vs Demand Trends",
    description:
      "Compare supply (listings created) vs demand (sales) over time. Best for multi-line charts, area charts, and dual-axis charts.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    queryParameters: [
      {
        name: "productId",
        type: "number",
        required: false,
        description: "Filter by product",
      },
      {
        name: "days",
        type: "number",
        required: false,
        description: "Number of days (default: 30)",
      },
    ],
    curlExample: `curl -X GET '${baseUrlMarketAnalysis}/charts/supply-demand-trends?productId=1&days=30'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          supply: [
            { date: "2025-10-01", value: 5000.0 },
            { date: "2025-10-02", value: 5200.0 },
          ],
          demand: [
            { date: "2025-10-01", value: 4500.0 },
            { date: "2025-10-02", value: 4800.0 },
          ],
          productName: "طماطم",
        },
        message: "Supply/demand trends chart data retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "market-share-by-product-chart",
    method: "GET",
    path: "/charts/market-share-by-product",
    title: "Market Share by Product",
    description:
      "Show which products dominate the market by revenue. Best for pie charts, donut charts, and treemap charts.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          items: [
            {
              productId: 1,
              productName: "طماطم",
              category: "خضروات",
              revenue: 1250000.0,
              percentage: 35.71,
              color: "#FF6384",
            },
            {
              productId: 2,
              productName: "خيار",
              category: "خضروات",
              revenue: 850000.0,
              percentage: 24.29,
              color: "#36A2EB",
            },
          ],
          totalValue: 3500000.0,
        },
        message: "Market share by product retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "price-volatility-chart",
    method: "GET",
    path: "/charts/price-volatility",
    title: "Price Volatility Chart",
    description:
      "Show price fluctuations with open/high/low/close data and standard deviation. Best for candlestick charts, box plots, and range charts.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    queryParameters: [
      {
        name: "productId",
        type: "number",
        required: false,
        description: "Filter by product",
      },
      {
        name: "groupBy",
        type: "string",
        required: false,
        description: '"day" | "week" | "month"',
      },
    ],
    curlExample: `curl -X GET '${baseUrlMarketAnalysis}/charts/price-volatility?productId=1&groupBy=week'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          data: [
            {
              date: "2025-10-01",
              open: 27.5,
              high: 32.0,
              low: 25.0,
              close: 30.5,
              standardDeviation: 2.35,
              transactionCount: 145,
            },
          ],
          productName: "طماطم",
          overallVolatility: 2.58,
        },
        message: "Price volatility chart data retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "daily-sales-sparkline-chart",
    method: "GET",
    path: "/charts/daily-sales-sparkline",
    title: "Daily Sales Sparkline",
    description:
      "Compact visualization of recent sales trend. Best for sparklines, mini charts, and KPI indicators.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    queryParameters: [
      {
        name: "productId",
        type: "number",
        required: false,
        description: "Filter by product",
      },
      {
        name: "days",
        type: "number",
        required: false,
        description: "Number of days (default: 7)",
      },
    ],
    curlExample: `curl -X GET '${baseUrlMarketAnalysis}/charts/daily-sales-sparkline?productId=1&days=7'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          values: [4250.0, 4580.5, 4120.0, 4650.0, 4890.5, 5120.0, 4980.5],
          dates: [
            "2025-11-06",
            "2025-11-07",
            "2025-11-08",
            "2025-11-09",
            "2025-11-10",
            "2025-11-11",
            "2025-11-12",
          ],
          trend: "increasing",
          changePercent: 17.18,
          min: 4120.0,
          max: 5120.0,
          avg: 4656.0,
        },
        message: "Daily sales sparkline data retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "dashboard-summary-chart",
    method: "GET",
    path: "/charts/dashboard-summary",
    title: "Dashboard Summary (KPI Cards)",
    description:
      "Complete dashboard overview with key metrics and trends. Best for dashboard KPI cards, summary widgets, and executive dashboards.",
    category: "charts",
    baseUrl: baseUrlMarketAnalysis,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          kpis: [
            {
              title: "Total Revenue",
              value: 3500000.0,
              unit: "JOD",
              change: 12.5,
              trend: "up",
              icon: "money",
            },
            {
              title: "Total Volume",
              value: 125450.5,
              unit: "kg",
              change: 5.8,
              trend: "up",
              icon: "weight",
            },
          ],
          period: {
            current: { start: "2025-10-13", end: "2025-11-12" },
            previous: { start: "2025-09-13", end: "2025-10-12" },
          },
        },
        message: "Dashboard summary retrieved",
      },
      null,
      2
    ),
  },

  // Filter Endpoints
  {
    id: "filters-available",
    method: "GET",
    path: "/filters/available",
    title: "Get Available Filters",
    description:
      "Get all available filter options for the user to choose from, including governorates, products, categories, date ranges, and price ranges.",
    category: "filters",
    baseUrl: baseUrlMarketAnalysis,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          governorates: ["Baghdad", "Basra", "Nineveh", "Erbil"],
          products: [
            {
              productId: 1,
              nameAr: "طماطم",
              nameEn: "Tomato",
              category: "خضروات",
              hasData: true,
            },
          ],
          categories: ["خضروات", "فواكه", "حبوب"],
          transactionTypes: ["direct", "auction", "tender"],
          dateRange: {
            earliest: "2025-01-01T00:00:00Z",
            latest: "2025-11-12T00:00:00Z",
          },
        },
        message: "Available filters retrieved",
      },
      null,
      2
    ),
  },

  {
    id: "filters-validate",
    method: "POST",
    path: "/filters/validate",
    title: "Validate Filter Parameters",
    description:
      "Validate filter parameters before making the actual query. Returns validation status, errors, warnings, and estimated results.",
    category: "filters",
    baseUrl: baseUrlMarketAnalysis,
    requestBody: JSON.stringify(
      {
        productIds: [1, 2, 3],
        governorates: ["Baghdad", "Basra"],
        startDate: "2025-10-01",
        endDate: "2025-11-01",
        minPrice: 10.0,
        maxPrice: 50.0,
        transactionType: "direct",
      },
      null,
      2
    ),
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          isValid: true,
          errors: [],
          warnings: ["Date range exceeds 90 days - query may be slow"],
          estimatedResults: 1250,
          estimatedExecutionTime: "2.5 seconds",
        },
        message: "Filter validation completed",
      },
      null,
      2
    ),
    curlExample: `curl -X POST '${baseUrlMarketAnalysis}/filters/validate' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "productIds": [1, 2, 3],
    "governorates": ["Baghdad", "Basra"],
    "startDate": "2025-10-01",
    "endDate": "2025-11-01"
  }'`,
  },

  // Dashboard APIs
  {
    id: "dashboard-auto-fill",
    method: "GET",
    path: "/auto-fill",
    title: "Auto-Fill Dashboard (Recommended)",
    description:
      "Load ALL essential dashboard data in one request. Perfect for initial page load. Returns overview, sales metrics, top products, recent activity, inventory, and price trends.",
    category: "dashboard",
    baseUrl: baseUrlDashboard,
    queryParameters: [
      {
        name: "governorate",
        type: "string",
        required: false,
        description: "Filter by governorate",
      },
      {
        name: "days",
        type: "number",
        required: false,
        description: "Number of days (default: 30)",
      },
    ],
    curlExample: `curl -X GET '${baseUrlDashboard}/auto-fill?governorate=Baghdad&days=30'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          overview: {
            totalUsers: 1250,
            totalFarms: 450,
            activeListings: 320,
            openAuctions: 45,
            openTenders: 12,
            totalInventory: 125000.5,
          },
          salesMetrics: {
            today: {
              revenue: 45200.5,
              transactions: 125,
            },
            yesterday: {
              revenue: 42100.0,
              transactions: 118,
            },
            revenueChange: 7.36,
            transactionsChange: 5.93,
          },
          topProducts: [
            {
              productId: 1,
              nameAr: "طماطم",
              nameEn: "Tomato",
              totalVolume: 45230.0,
              totalRevenue: 1250000.0,
              avgPrice: 27.65,
            },
          ],
        },
        message: "Dashboard data retrieved successfully",
      },
      null,
      2
    ),
    notes: [
      "⭐ RECOMMENDED: Use this for initial dashboard load",
      "Returns all essential data in one request",
      "Reduces number of API calls significantly",
    ],
  },

  {
    id: "dashboard-overview",
    method: "GET",
    path: "/overview",
    title: "Market Overview",
    description:
      "Period-over-period comparison with trend analysis. Returns metrics, market share, and active entities.",
    category: "dashboard",
    baseUrl: baseUrlDashboard,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          period: {
            days: 30,
            startDate: "2025-10-13",
            endDate: "2025-11-12",
          },
          metrics: {
            revenue: {
              current: 3500000.0,
              previous: 3200000.0,
              change: 9.38,
              trend: "up",
            },
            volume: {
              current: 125000.5,
              previous: 118000.0,
              change: 5.93,
              trend: "up",
            },
          },
          marketShare: [
            {
              type: "direct",
              count: 856,
              volume: 85000.0,
              revenue: 2500000.0,
              percentage: 71.43,
            },
          ],
        },
        message: "Market overview retrieved successfully",
      },
      null,
      2
    ),
  },

  {
    id: "dashboard-real-time",
    method: "GET",
    path: "/real-time",
    title: "Real-Time Data",
    description:
      "Live monitoring data for real-time dashboards. Poll every 10-30 seconds. Returns recent transactions, active bids, today's stats, and system health.",
    category: "dashboard",
    baseUrl: baseUrlDashboard,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          timestamp: "2025-11-12T14:30:25.123Z",
          recentTransactions: [
            {
              transactionId: 12345,
              productName: "طماطم",
              quantity: 250.0,
              unitPrice: 28.5,
              totalAmount: 7125.0,
              transactionType: "direct",
              createdAt: "2025-11-12T14:28:15Z",
            },
          ],
          activeBids: [
            {
              bidId: 5678,
              auctionId: 234,
              cropName: "خيار طازج",
              bidderName: "عمر الخطيب",
              bidAmount: 5500.0,
            },
          ],
          todayStats: {
            newUsers: 8,
            newListings: 45,
            newAuctions: 12,
            newTenders: 3,
            newOrders: 125,
          },
          systemHealth: {
            totalUsers: 1250,
            activeUsersToday: 342,
            totalProducts: 156,
            totalFarms: 450,
          },
        },
        message: "Real-time data retrieved successfully",
      },
      null,
      2
    ),
    notes: [
      "Poll every 10-30 seconds for real-time updates",
      "Use for live monitoring dashboards",
      "Returns only recent/live data",
    ],
  },

  {
    id: "dashboard-analytics-breakdown",
    method: "GET",
    path: "/analytics/breakdown",
    title: "Analytics Breakdown",
    description:
      "Flexible drill-down analytics by various dimensions. Group by product, governorate, category, or type.",
    category: "dashboard",
    baseUrl: baseUrlDashboard,
    queryParameters: [
      {
        name: "groupBy",
        type: "string",
        required: true,
        description: '"product" | "governorate" | "category" | "type"',
      },
      {
        name: "governorate",
        type: "string",
        required: false,
        description: "Filter by governorate",
      },
      {
        name: "days",
        type: "number",
        required: false,
        description: "Number of days (default: 30)",
      },
      {
        name: "topN",
        type: "number",
        required: false,
        description: "Top N results (default: 10)",
      },
    ],
    curlExample: `curl -X GET '${baseUrlDashboard}/analytics/breakdown?groupBy=product&topN=5'`,
    responseExample: JSON.stringify(
      {
        success: true,
        data: [
          {
            productId: 1,
            name: "طماطم",
            category: "خضروات",
            totalVolume: 45230.0,
            totalRevenue: 1250000.0,
            avgPrice: 27.65,
            transactions: 856,
          },
        ],
        message: "Analytics breakdown by product retrieved successfully",
      },
      null,
      2
    ),
  },

  {
    id: "dashboard-supply-chain",
    method: "GET",
    path: "/analytics/supply-chain",
    title: "Supply Chain Analytics",
    description:
      "End-to-end supply chain monitoring. Returns production, sales, inventory, logistics, and waste data.",
    category: "dashboard",
    baseUrl: baseUrlDashboard,
    responseExample: JSON.stringify(
      {
        success: true,
        data: {
          period: {
            days: 30,
            startDate: "2025-10-13",
            endDate: "2025-11-12",
          },
          production: {
            total: 150000.0,
            byGovernorate: [
              {
                governorate: "Diyala",
                quantity: 50000.0,
                farms: 120,
              },
            ],
          },
          sales: {
            total: 125000.0,
            efficiency: 83.33,
          },
          inventory: {
            current: 125000.5,
            turnoverRate: 100.0,
          },
          logistics: {
            activeTransports: 45,
            completedTransports: 234,
          },
        },
        message: "Supply chain analytics retrieved successfully",
      },
      null,
      2
    ),
  },

  {
    id: "dashboard-kpis",
    method: "GET",
    path: "/kpis",
    title: "Basic KPIs",
    description:
      "Simple KPIs for a specific date. Returns total sales, top crops, available crops quantity, and stock turnover.",
    category: "dashboard",
    baseUrl: baseUrlDashboard,
    queryParameters: [
      {
        name: "date",
        type: "string",
        required: false,
        description: "ISO 8601 date (default: today)",
      },
    ],
    responseExample: JSON.stringify(
      {
        totalSalesToday: 45200.5,
        topCrops: [
          { crop: "طماطم", qty: 5230.0 },
          { crop: "خيار", qty: 3580.5 },
        ],
        availableCropsQty: 125000.5,
        sold30DaysQty: 98450.0,
        stockTurnover: 0.785,
      },
      null,
      2
    ),
  },
];
