# 📊 Complete Analysis & Charts System Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Non-Admin User Analysis & Charts](#non-admin-user-analysis--charts)
3. [Database Schema](#database-schema)
4. [API Endpoints Reference](#api-endpoints-reference)
5. [Chart Types & Visualizations](#chart-types--visualizations)
6. [Data Transfer Objects (DTOs)](#data-transfer-objects-dtos)
7. [Service Layer](#service-layer)
8. [Request/Response Examples](#requestresponse-examples)
9. [Dashboard System](#dashboard-system)
10. [Filter System](#filter-system)
11. [Business Logic & Calculations](#business-logic--calculations)

---

## System Overview

The Analysis & Charts System in SouqAlHal provides comprehensive market intelligence, analytics, and visualization capabilities for the agricultural marketplace. The system includes:

- **Market Analysis**: Volume, price, supply/demand analysis
- **Chart Data**: 11 specialized chart endpoints for different visualization types
- **Dashboard Analytics**: Real-time KPIs, trends, and summaries
- **Filter System**: Advanced filtering by governorate, product, date range, category
- **Price Forecasting**: Predictive analytics based on historical data
- **Supply Chain Analytics**: End-to-end production to sales tracking

**Base URLs:**
- Market Analysis (Non-Admin): `/api/market-analysis` or `/api/MarketAnalysis`
- Charts (Non-Admin): `/api/market-analysis/charts` or `/api/MarketAnalysis/charts`
- Dashboard (Admin): `/api/gov/dashboard`
- Reports (Admin): `/api/gov/reports`

---

## Non-Admin User Analysis & Charts

This section documents all analysis and chart endpoints available to **regular users** (non-admin). These endpoints provide market intelligence, price trends, volume analysis, and visualizations that help users make informed decisions about buying and selling agricultural products.

### Overview

Non-admin users have access to:
- **7 Market Analysis Endpoints**: Comprehensive analysis, volume, price, supply/demand, trends, top products, and price forecasting
- **11 Chart Endpoints**: Specialized chart data for various visualization types
- **5 Filter Endpoints**: Get available filters, governorates, products, categories, and date ranges
- **Government Price Data**: Access to latest government pricing information

**Authentication**: All endpoints require user authentication (Bearer token)

**Base URL**: `/api/market-analysis` or `/api/MarketAnalysis`

---

### Market Analysis Endpoints (Non-Admin)

#### 1. Comprehensive Market Analysis
**Endpoint:** `GET /api/market-analysis/comprehensive-analysis` or `GET /api/MarketAnalysis/comprehensive-analysis`

**Description:** Returns complete market analysis including volume, price, and supply/demand data. Perfect for getting an overview of market conditions.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `Governorate` | long? | No | Filter by governorate ID |
| `ProductId` | long? | No | Filter by product ID |
| `ProductName` | string? | No | Filter by product name |
| `StartDate` | DateTime? | No | Start date for analysis |
| `EndDate` | DateTime? | No | End date for analysis |
| `AnalysisType` | string? | No | Type of analysis |

**Response:**
```json
{
  "success": true,
  "data": {
    "volumeAnalysis": [
      {
        "governorateId": 1,
        "productName": "طماطم",
        "productId": 1,
        "totalVolume": 5000.5,
        "averagePrice": 25.00,
        "minPrice": 20.00,
        "maxPrice": 30.00,
        "transactionCount": 125,
        "marketValue": 125000.00,
        "analysisDate": "2025-11-15T10:00:00Z"
      }
    ],
    "priceAnalysis": [
      {
        "governorateId": 1,
        "productName": "طماطم",
        "productId": 1,
        "totalVolume": 0,
        "averagePrice": 25.00,
        "minPrice": 20.00,
        "maxPrice": 30.00,
        "transactionCount": 125,
        "marketValue": 0,
        "analysisDate": "2025-11-15T10:00:00Z"
      }
    ],
    "supplyDemandAnalysis": [
      {
        "productName": "طماطم",
        "governorateId": 1,
        "totalSupply": 10000.0,
        "totalDemand": 8000.0,
        "supplyDemandRatio": 1.25,
        "marketStatus": "Oversupply"
      }
    ],
    "generatedAt": "2025-11-15T10:00:00Z"
  },
  "message": "Comprehensive analysis retrieved successfully"
}
```

**Use Cases:**
- Market overview dashboard
- Product research before listing
- Understanding market conditions
- Price discovery

---

#### 2. Volume Analysis
**Endpoint:** `GET /api/market-analysis/volume-analysis` or `GET /api/MarketAnalysis/volume-analysis`

**Description:** Analyzes sales volume by product and governorate. Helps identify which products are selling well and where.

**Query Parameters:** Same as comprehensive analysis

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "governorateId": 1,
      "productName": "طماطم",
      "productId": 1,
      "totalVolume": 5000.5,
      "averagePrice": 25.00,
      "minPrice": 20.00,
      "maxPrice": 30.00,
      "transactionCount": 125,
      "marketValue": 125000.00,
      "analysisDate": "2025-11-15T10:00:00Z"
    }
  ],
  "message": "Volume analysis retrieved successfully"
}
```

**Use Cases:**
- Identify high-demand products
- Understand market volume trends
- Plan inventory levels

---

#### 3. Price Analysis
**Endpoint:** `GET /api/market-analysis/price-analysis` or `GET /api/MarketAnalysis/price-analysis`

**Description:** Analyzes price trends including min, max, and average prices. Essential for pricing decisions.

**Query Parameters:** Same as comprehensive analysis

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "governorateId": 1,
      "productName": "طماطم",
      "productId": 1,
      "totalVolume": 0,
      "averagePrice": 25.00,
      "minPrice": 20.00,
      "maxPrice": 30.00,
      "transactionCount": 125,
      "marketValue": 0,
      "analysisDate": "2025-11-15T10:00:00Z"
    }
  ],
  "message": "Price analysis retrieved successfully"
}
```

**Use Cases:**
- Set competitive prices
- Understand price ranges
- Price negotiation reference

---

#### 4. Supply & Demand Analysis
**Endpoint:** `GET /api/market-analysis/supply-demand` or `GET /api/MarketAnalysis/supply-demand`

**Description:** Analyzes supply and demand balance for products. Helps identify market opportunities.

**Query Parameters:** Same as comprehensive analysis

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productName": "طماطم",
      "governorateId": 1,
      "totalSupply": 10000.0,
      "totalDemand": 8000.0,
      "supplyDemandRatio": 1.25,
      "marketStatus": "Oversupply"
    }
  ],
  "message": "Supply and demand analysis retrieved successfully"
}
```

**Market Status Values:**
- `"Oversupply"`: Ratio > 1.2 (supply exceeds demand by 20%+)
- `"High Demand"`: Ratio < 0.8 (demand exceeds supply by 20%+)
- `"Balanced"`: Ratio between 0.8 and 1.2

**Use Cases:**
- Identify high-demand markets
- Understand market balance
- Strategic planning

---

#### 5. Market Trends
**Endpoint:** `GET /api/market-analysis/market-trends` or `GET /api/MarketAnalysis/market-trends`

**Description:** Gets market trends over time with daily breakdown. Shows price and volume movements.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `ProductId` | long? | No | null | Filter by product ID |
| `days` | int | No | 30 | Number of days to analyze |

**Response:**
```json
{
  "success": true,
  "data": {
    "productName": "طماطم",
    "governorateId": 1,
    "startDate": "2025-10-16T00:00:00Z",
    "endDate": "2025-11-15T00:00:00Z",
    "dailyTrends": [
      {
        "date": "2025-11-01T00:00:00Z",
        "averagePrice": 24.50,
        "totalVolume": 500.0,
        "transactionCount": 25
      }
    ],
    "summary": {
      "averagePriceChange": 2.50,
      "volumeChange": 500.0,
      "priceTrend": "Increasing",
      "volumeTrend": "Increasing"
    }
  },
  "message": "Market trends retrieved successfully"
}
```

**Trend Calculation:**
- Compares first 7 days vs last 7 days
- Price trend: "Increasing", "Decreasing", or "Stable"
- Volume trend: "Increasing", "Decreasing", or "Stable"

**Use Cases:**
- Track price movements
- Identify trends
- Timing decisions

---

#### 6. Top Traded Products
**Endpoint:** `GET /api/market-analysis/top-products` or `GET /api/MarketAnalysis/top-products`

**Description:** Gets top traded products by volume or value. Shows most active products in the market.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `topN` | int | No | 10 | Number of top products to return |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": 1,
      "productName": "طماطم",
      "totalVolume": 5000.5,
      "totalValue": 125000.00,
      "transactionCount": 125
    }
  ],
  "message": "Top products retrieved successfully"
}
```

**Use Cases:**
- Discover popular products
- Market research
- Product selection

---

#### 7. Price Forecast
**Endpoint:** `GET /api/market-analysis/price-forecast` or `GET /api/MarketAnalysis/price-forecast`

**Description:** Forecasts future prices based on historical data using linear regression. Helps with pricing strategy.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long | Yes | - | Product ID to forecast |
| `governorate` | long? | No | null | Filter by governorate ID |
| `forecastDays` | int | No | 30 | Number of days to forecast |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": 1,
      "productName": "طماطم",
      "governorateId": 1,
      "currentPrice": 25.00,
      "forecastedPrice": 26.50,
      "changePercentage": 6.0,
      "trend": "Increasing",
      "forecastDate": "2025-11-16T00:00:00Z",
      "confidenceLevel": 98.0
    }
  ],
  "message": "Price forecast generated successfully"
}
```

**Forecast Algorithm:**
- Uses last 90 days of historical data
- Calculates daily price change trend
- Projects future prices based on trend
- Confidence decreases by 2% per day (100% for day 1, 98% for day 2, etc.)

**Use Cases:**
- Pricing strategy
- Market timing
- Investment decisions

---

### Chart Endpoints (Non-Admin)

All chart endpoints are under `/api/market-analysis/charts/` or `/api/MarketAnalysis/charts/`

#### 1. Price Trends Chart (Line/Area Chart)
**Endpoint:** `GET /api/market-analysis/charts/price-trends` or `GET /api/MarketAnalysis/charts/price-trends`

**Description:** Time-series data showing price trends with min, max, and average prices.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long? | No | null | Filter by product ID |
| `governorate` | long? | No | null | Filter by governorate ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |
| `groupBy` | string | No | "day" | "day", "week", or "month" |

**Response:**
```json
{
  "success": true,
  "data": {
    "averagePrice": [
      { "date": "2025-11-01T00:00:00Z", "value": 25.50 },
      { "date": "2025-11-02T00:00:00Z", "value": 26.00 }
    ],
    "minPrice": [
      { "date": "2025-11-01T00:00:00Z", "value": 22.00 },
      { "date": "2025-11-02T00:00:00Z", "value": 23.00 }
    ],
    "maxPrice": [
      { "date": "2025-11-01T00:00:00Z", "value": 28.00 },
      { "date": "2025-11-02T00:00:00Z", "value": 29.00 }
    ],
    "productName": "طماطم",
    "governorate": 1
  },
  "message": "Price trends chart data retrieved"
}
```

**Best For:** Line charts, Area charts, Multi-line charts

---

#### 2. Volume by Governorate (Bar/Pie Chart)
**Endpoint:** `GET /api/market-analysis/charts/volume-by-governorate` or `GET /api/MarketAnalysis/charts/volume-by-governorate`

**Description:** Sales volume distribution across different governorates.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long? | No | null | Filter by product ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      { "category": "1", "value": 1500.50 },
      { "category": "2", "value": 1200.00 }
    ],
    "totalVolume": 2700.50,
    "productName": "طماطم"
  },
  "message": "Volume by governorate chart data retrieved"
}
```

**Best For:** Bar charts, Horizontal bar charts, Pie charts, Donut charts

---

#### 3. Transaction Type Distribution (Pie/Donut Chart)
**Endpoint:** `GET /api/market-analysis/charts/transaction-type-distribution` or `GET /api/MarketAnalysis/charts/transaction-type-distribution`

**Description:** Distribution of transactions by type (direct, auction, tender).

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      { "category": "direct", "value": 150 },
      { "category": "auction", "value": 85 },
      { "category": "tender", "value": 65 }
    ],
    "totalTransactions": 300,
    "governorate": 1
  },
  "message": "Transaction type distribution retrieved"
}
```

**Best For:** Pie charts, Donut charts

---

#### 4. Top Products by Revenue (Bar Chart)
**Endpoint:** `GET /api/market-analysis/charts/top-products-by-revenue` or `GET /api/MarketAnalysis/charts/top-products-by-revenue`

**Description:** Top-selling products ranked by revenue.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `topN` | int | No | 10 | Number of top products |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "productId": 1,
        "productName": "طماطم",
        "revenue": 45000.00,
        "volume": 2500.00,
        "transactionCount": 150
      }
    ],
    "totalRevenue": 125000.00,
    "governorate": 1
  },
  "message": "Top products by revenue retrieved"
}
```

**Best For:** Horizontal bar charts, Stacked bar charts

---

#### 5. Price Comparison by Governorate (Grouped Bar Chart)
**Endpoint:** `GET /api/market-analysis/charts/price-comparison-by-governorate` or `GET /api/MarketAnalysis/charts/price-comparison-by-governorate`

**Description:** Compares prices for a specific product across different governorates.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long | Yes | - | Product ID to compare |
| `date` | DateTime? | No | today | Date for comparison |

**Response:**
```json
{
  "success": true,
  "data": {
    "productName": "طماطم",
    "prices": [
      {
        "governorate": 1,
        "averagePrice": 25.50,
        "minPrice": 22.00,
        "maxPrice": 28.00
      }
    ],
    "date": "2025-11-15T00:00:00Z"
  },
  "message": "Price comparison by governorate retrieved"
}
```

**Best For:** Grouped bar charts, Multi-series bar charts

---

#### 6. Sales Heatmap (Heatmap/Calendar Chart)
**Endpoint:** `GET /api/market-analysis/charts/sales-heatmap` or `GET /api/MarketAnalysis/charts/sales-heatmap`

**Description:** Daily sales data for the entire year, perfect for heatmap visualizations.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long? | No | null | Filter by product ID |
| `governorate` | long? | No | null | Filter by governorate ID |
| `year` | int? | No | current year | Year for heatmap |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "date": "2025-01-01T00:00:00Z",
        "value": 12500.00,
        "intensity": "high"
      }
    ],
    "year": 2025,
    "minValue": 1000.00,
    "maxValue": 50000.00,
    "productName": "طماطم",
    "governorate": 1
  },
  "message": "Sales heatmap data retrieved"
}
```

**Intensity Levels:**
- `"high"`: Value > 70% of max
- `"medium"`: Value between 30% and 70% of max
- `"low"`: Value < 30% of max

**Best For:** Heatmaps, Calendar charts, Activity maps

---

#### 7. Supply vs Demand Trends (Multi-line Chart)
**Endpoint:** `GET /api/market-analysis/charts/supply-demand-trends` or `GET /api/MarketAnalysis/charts/supply-demand-trends`

**Description:** Shows supply and demand trends over time for a specific product.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long | Yes | - | Product ID to analyze |
| `governorate` | long? | No | null | Filter by governorate ID |
| `days` | int | No | 30 | Number of days |

**Response:**
```json
{
  "success": true,
  "data": {
    "supply": [
      { "date": "2025-11-01T00:00:00Z", "value": 1500.00 }
    ],
    "demand": [
      { "date": "2025-11-01T00:00:00Z", "value": 1200.00 }
    ],
    "productName": "طماطم",
    "governorate": 1
  },
  "message": "Supply vs demand trends retrieved"
}
```

**Data Sources:**
- **Supply**: From `DirectListings` (available quantity)
- **Demand**: From `SalesTransactions` (sold quantity)

**Best For:** Multi-line charts, Area charts, Dual-axis charts

---

#### 8. Market Share by Product (Pie/Treemap Chart)
**Endpoint:** `GET /api/market-analysis/charts/market-share-by-product` or `GET /api/MarketAnalysis/charts/market-share-by-product`

**Description:** Shows market share distribution across different products.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "productId": 1,
        "productName": "طماطم",
        "value": 45000.00,
        "percentage": 35.50,
        "category": "خضروات"
      }
    ],
    "totalValue": 125000.00,
    "governorate": 1
  },
  "message": "Market share by product retrieved"
}
```

**Best For:** Pie charts, Donut charts, Treemap charts

---

#### 9. Daily Sales Sparkline (Sparkline/Mini Chart)
**Endpoint:** `GET /api/market-analysis/charts/daily-sales-sparkline` or `GET /api/MarketAnalysis/charts/daily-sales-sparkline`

**Description:** Compact daily sales data perfect for small charts and KPI indicators.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long? | No | null | Filter by product ID |
| `governorate` | long? | No | null | Filter by governorate ID |
| `days` | int | No | 7 | Number of days |

**Response:**
```json
{
  "success": true,
  "data": {
    "values": [1200.50, 1350.00, 1400.25, 1380.00, 1500.00, 1450.50, 1600.00],
    "dates": ["2025-11-09T00:00:00Z", "2025-11-10T00:00:00Z", ...],
    "currentValue": 1600.00,
    "changePercentage": 10.32,
    "trend": "up"
  },
  "message": "Daily sales sparkline data retrieved"
}
```

**Trend Values:**
- `"up"`: Change > 2%
- `"down"`: Change < -2%
- `"stable"`: Change between -2% and 2%

**Best For:** Sparklines, Mini line charts, KPI indicators

---

#### 10. Price Volatility (Candlestick/Box Plot)
**Endpoint:** `GET /api/market-analysis/charts/price-volatility` or `GET /api/MarketAnalysis/charts/price-volatility`

**Description:** Provides OHLC (Open, High, Low, Close) data for price volatility analysis.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long | Yes | - | Product ID to analyze |
| `governorate` | long? | No | null | Filter by governorate ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |
| `groupBy` | string | No | "day" | "day", "week", or "month" |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "date": "2025-11-01T00:00:00Z",
        "open": 24.50,
        "close": 26.00,
        "high": 27.00,
        "low": 23.50,
        "averagePrice": 25.25,
        "transactionCount": 45
      }
    ],
    "productName": "طماطم",
    "governorate": 1,
    "overallVolatility": 1.85
  },
  "message": "Price volatility data retrieved"
}
```

**Volatility Calculation:**
- Standard deviation of all prices in the period
- Higher value = more price volatility

**Best For:** Candlestick charts, Box plots, Range charts

---

#### 11. Dashboard Summary (KPI Cards)
**Endpoint:** `GET /api/market-analysis/charts/dashboard-summary` or `GET /api/MarketAnalysis/charts/dashboard-summary`

**Description:** Comprehensive summary statistics for dashboard KPI cards.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |

**Response:**
```json
{
  "success": true,
  "data": {
    "totalRevenue": {
      "title": "Total Revenue",
      "value": 125000.00,
      "unit": "EGP",
      "changePercentage": 15.50,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "totalVolume": {
      "title": "Total Volume",
      "value": 5000.5,
      "unit": "kg",
      "changePercentage": 10.25,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "totalTransactions": {
      "title": "Total Transactions",
      "value": 125,
      "unit": "transactions",
      "changePercentage": 8.50,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "averagePrice": {
      "title": "Average Price",
      "value": 25.00,
      "unit": "EGP/kg",
      "changePercentage": 3.24,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "activeProducts": {
      "title": "Active Products",
      "value": 45,
      "unit": "products",
      "changePercentage": 5.00,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "topGovernorate": {
      "title": "Top Governorate",
      "value": 0,
      "unit": "governerate",
      "changePercentage": 0,
      "trend": "stable"
    },
    "revenueSparkline": [
      { "date": "2025-11-09T00:00:00Z", "value": 1200.50 }
    ],
    "topProducts": [
      { "category": "طماطم", "value": 45000.00 }
    ]
  },
  "message": "Dashboard summary retrieved"
}
```

**Best For:** Dashboard KPI cards, Summary widgets, Statistics panels

---

### Filter Endpoints (Non-Admin)

#### Get Available Filters
**Endpoint:** `GET /api/market-analysis/filters/available` or `GET /api/MarketAnalysis/filters/available`

**Description:** Gets all available filter options for the user to choose from.

**Response:**
```json
{
  "success": true,
  "data": {
    "governorates": [1, 2, 3],
    "products": [
      {
        "productId": 1,
        "nameAr": "طماطم",
        "nameEn": "Tomato",
        "category": "خضروات"
      }
    ],
    "categories": ["خضروات", "فواكه"],
    "transactionTypes": ["direct", "auction", "tender"],
    "availableDateRange": {
      "minDate": "2024-01-01T00:00:00Z",
      "maxDate": "2025-11-15T00:00:00Z"
    },
    "priceRange": {
      "minPrice": 10.00,
      "maxPrice": 100.00
    },
    "volumeRange": {
      "minVolume": 1.0,
      "maxVolume": 10000.0
    }
  },
  "message": "Available filters retrieved"
}
```

---

#### Get Governorates with Data
**Endpoint:** `GET /api/market-analysis/filters/governorates` or `GET /api/MarketAnalysis/filters/governorates`

**Description:** Gets list of governorates that have sales data.

**Response:**
```json
{
  "success": true,
  "data": [1, 2, 3, 4, 5],
  "message": "Governorates retrieved"
}
```

---

#### Get Products with Data
**Endpoint:** `GET /api/market-analysis/filters/products` or `GET /api/MarketAnalysis/filters/products`

**Description:** Gets list of products that have sales data.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `category` | string? | No | Filter by category |
| `governorate` | long? | No | Filter by governorate ID |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": 1,
      "nameAr": "طماطم",
      "nameEn": "Tomato",
      "category": "خضروات"
    }
  ],
  "message": "Products retrieved"
}
```

---

#### Get Categories
**Endpoint:** `GET /api/market-analysis/filters/categories` or `GET /api/MarketAnalysis/filters/categories`

**Description:** Gets list of all product categories.

**Response:**
```json
{
  "success": true,
  "data": ["خضروات", "فواكه", "حبوب"],
  "message": "Categories retrieved"
}
```

---

#### Get Available Date Range
**Endpoint:** `GET /api/market-analysis/filters/date-range` or `GET /api/MarketAnalysis/filters/date-range`

**Description:** Gets the available date range for filtering.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ProductId` | long? | No | Filter by product ID |
| `governorate` | long? | No | Filter by governorate ID |

**Response:**
```json
{
  "success": true,
  "data": {
    "minDate": "2024-01-01T00:00:00Z",
    "maxDate": "2025-11-15T00:00:00Z"
  },
  "message": "Date range retrieved"
}
```

---

#### Validate Filters
**Endpoint:** `POST /api/market-analysis/filters/validate` or `POST /api/MarketAnalysis/filters/validate`

**Description:** Validates filter parameters before querying.

**Request Body:**
```json
{
  "startDate": "2025-11-01T00:00:00Z",
  "endDate": "2025-11-15T00:00:00Z",
  "governorate": 1,
  "productId": 1,
  "productIds": [1, 2, 3],
  "transactionType": "direct",
  "category": "خضروات",
  "minPrice": 10.00,
  "maxPrice": 100.00,
  "minQuantity": 1.0,
  "maxQuantity": 1000.0
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "isValid": true,
    "errors": [],
    "warnings": ["Date range exceeds 1 year. Query may be slow."]
  },
  "message": "Filter validation completed"
}
```

---

### Non-Admin User Examples

#### Example 1: Get Price Trends for Product
```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/charts/price-trends?ProductId=1&governorate=1&groupBy=day" \
  -H "Authorization: Bearer {token}"
```

#### Example 2: Get Top 10 Products by Revenue
```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/charts/top-products-by-revenue?governorate=1&topN=10" \
  -H "Authorization: Bearer {token}"
```

#### Example 3: Get Supply vs Demand Trends
```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/charts/supply-demand-trends?ProductId=1&governorate=1&days=30" \
  -H "Authorization: Bearer {token}"
```

#### Example 4: Get Comprehensive Market Analysis
```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/comprehensive-analysis?ProductId=1&Governorate=1&StartDate=2025-11-01&EndDate=2025-11-15" \
  -H "Authorization: Bearer {token}"
```

#### Example 5: Get Price Forecast
```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/price-forecast?ProductId=1&governorate=1&forecastDays=30" \
  -H "Authorization: Bearer {token}"
```

---

### Non-Admin User Integration Guide

#### React/TypeScript Example - Price Trends Chart
```typescript
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

function PriceTrendsChart({ productId, governorate }: Props) {
  const [data, setData] = useState<PriceTrendsChartData | null>(null);

  useEffect(() => {
    fetch(`/api/market-analysis/charts/price-trends?ProductId=${productId}&governorate=${governorate}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          // Transform for Recharts
          const transformed = result.data.averagePrice.map((item, idx) => ({
            date: new Date(item.date).toLocaleDateString(),
            average: item.value,
            min: result.data.minPrice[idx].value,
            max: result.data.maxPrice[idx].value,
          }));
          setData(transformed);
        }
      });
  }, [productId, governorate]);

  return (
    <LineChart width={600} height={300} data={data}>
      <XAxis dataKey="date" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey="average" stroke="#8884d8" name="Average" />
      <Line type="monotone" dataKey="min" stroke="#82ca9d" name="Min" />
      <Line type="monotone" dataKey="max" stroke="#ffc658" name="Max" />
    </LineChart>
  );
}
```

---

### Key Differences: Non-Admin vs Admin

| Feature | Non-Admin Users | Admin Users |
|---------|----------------|-------------|
| **Market Analysis** | ✅ Full access | ✅ Full access |
| **Charts** | ✅ All 11 chart types | ✅ All 11 chart types |
| **Filters** | ✅ All filter endpoints | ✅ All filter endpoints |
| **Dashboard** | ❌ No access | ✅ Full dashboard access |
| **User Analytics** | ❌ No access | ✅ User-specific analytics |
| **Real-Time Data** | ❌ No access | ✅ Real-time monitoring |
| **Supply Chain Analytics** | ❌ No access | ✅ Full supply chain data |
| **Reports** | ❌ No access | ✅ Report generation |

**Note:** Non-admin users can access all market analysis and chart endpoints, but do not have access to admin dashboard features, user analytics, real-time monitoring, or report generation.

---

## Database Schema

### Table: `SalesTransactions`
Stores all completed sales transactions from auctions, tenders, and direct sales.

| Column | Type | Description |
|--------|------|-------------|
| `TransactionId` | bigint (PK) | Primary key |
| `ProductId` | bigint (FK) | References `Products.ProductId` |
| `SellerUserId` | bigint (FK) | Seller user ID |
| `BuyerUserId` | bigint (FK) | Buyer user ID |
| `Quantity` | decimal(18,3) | Quantity sold |
| `UnitPrice` | decimal(18,2) | Price per unit |
| `TotalAmount` | decimal(18,2) | Total transaction value |
| `TransactionDate` | datetime | Transaction timestamp |
| `GovernorateId` | bigint (FK) | Governorate ID |
| `District` | varchar(100) (nullable) | District name |
| `TransactionType` | varchar(20) | "direct", "auction", or "tender" |
| `QualityGrade` | varchar(50) (nullable) | Quality indicator |
| `DeliveryStatus` | varchar(50) (nullable) | Delivery status |
| `SourceOrderId` | bigint (nullable) | Direct sale order ID |
| `SourceAuctionId` | bigint (nullable) | Auction ID |
| `SourceTenderId` | bigint (nullable) | Tender ID |
| `CreatedAt` | datetime | Record creation timestamp |

**Indexes:**
- `IX_Sales_Product_Date` on (`ProductId`, `TransactionDate`)
- `IX_Sales_Location_Date` on (`GovernorateId`, `TransactionDate`)
- `IX_Sales_Type_Date` on (`TransactionType`, `TransactionDate`)

### Table: `MarketPrices`
Stores market price data (government prices, wholesale, retail).

| Column | Type | Description |
|--------|------|-------------|
| `MarketPriceId` | bigint (PK) | Primary key |
| `ProductId` | bigint (FK) | References `Products.ProductId` |
| `GovernorateId` | bigint (FK) | Governorate ID |
| `District` | varchar(100) (nullable) | District name |
| `MarketName` | varchar(150) (nullable) | Market name |
| `WholesalePrice` | decimal(18,2) (nullable) | Wholesale price |
| `RetailPrice` | decimal(18,2) (nullable) | Retail price |
| `MinPrice` | decimal(18,2) (nullable) | Minimum price |
| `MaxPrice` | decimal(18,2) (nullable) | Maximum price |
| `AveragePrice` | decimal(18,2) (nullable) | Average price |
| `PriceDate` | date | Price date |
| `Source` | varchar(100) (nullable) | Price source |
| `QualityIndicator` | varchar(50) (nullable) | Quality indicator |
| `CreatedAt` | datetime | Record creation timestamp |

**Indexes:**
- `IX_MarketPrices_Product_Date` on (`ProductId`, `PriceDate`)
- `IX_MarketPrices_Location_Date` on (`GovernorateId`, `PriceDate`)

---

## API Endpoints Reference

> **Note:** This section provides detailed reference for all endpoints. For a consolidated view of **Non-Admin User** endpoints, see the [Non-Admin User Analysis & Charts](#non-admin-user-analysis--charts) section above.

### Market Analysis Endpoints

#### 1. Comprehensive Market Analysis
**Endpoint:** `GET /api/market-analysis/comprehensive-analysis`

**Description:** Returns complete market analysis including volume, price, and supply/demand data.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `Governorate` | long? | No | Filter by governorate ID |
| `ProductId` | long? | No | Filter by product ID |
| `ProductName` | string? | No | Filter by product name |
| `StartDate` | DateTime? | No | Start date for analysis |
| `EndDate` | DateTime? | No | End date for analysis |
| `AnalysisType` | string? | No | Type of analysis |

**Response:**
```json
{
  "success": true,
  "data": {
    "volumeAnalysis": [
      {
        "governorateId": 1,
        "productName": "طماطم",
        "productId": 1,
        "totalVolume": 5000.5,
        "averagePrice": 25.00,
        "minPrice": 20.00,
        "maxPrice": 30.00,
        "transactionCount": 125,
        "marketValue": 125000.00,
        "analysisDate": "2025-11-15T10:00:00Z"
      }
    ],
    "priceAnalysis": [...],
    "supplyDemandAnalysis": [...],
    "generatedAt": "2025-11-15T10:00:00Z"
  },
  "message": "Comprehensive analysis retrieved successfully"
}
```

---

#### 2. Volume Analysis
**Endpoint:** `GET /api/market-analysis/volume-analysis`

**Description:** Analyzes sales volume by product and governorate.

**Query Parameters:** Same as comprehensive analysis

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "governorateId": 1,
      "productName": "طماطم",
      "productId": 1,
      "totalVolume": 5000.5,
      "averagePrice": 25.00,
      "minPrice": 20.00,
      "maxPrice": 30.00,
      "transactionCount": 125,
      "marketValue": 125000.00,
      "analysisDate": "2025-11-15T10:00:00Z"
    }
  ],
  "message": "Volume analysis retrieved successfully"
}
```

---

#### 3. Price Analysis
**Endpoint:** `GET /api/market-analysis/price-analysis`

**Description:** Analyzes price trends including min, max, and average prices.

**Query Parameters:** Same as comprehensive analysis

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "governorateId": 1,
      "productName": "طماطم",
      "productId": 1,
      "totalVolume": 0,
      "averagePrice": 25.00,
      "minPrice": 20.00,
      "maxPrice": 30.00,
      "transactionCount": 125,
      "marketValue": 0,
      "analysisDate": "2025-11-15T10:00:00Z"
    }
  ],
  "message": "Price analysis retrieved successfully"
}
```

---

#### 4. Supply & Demand Analysis
**Endpoint:** `GET /api/market-analysis/supply-demand`

**Description:** Analyzes supply and demand balance for products.

**Query Parameters:** Same as comprehensive analysis

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productName": "طماطم",
      "governorateId": 1,
      "totalSupply": 10000.0,
      "totalDemand": 8000.0,
      "supplyDemandRatio": 1.25,
      "marketStatus": "Oversupply"
    }
  ],
  "message": "Supply and demand analysis retrieved successfully"
}
```

**Market Status Values:**
- `"Oversupply"`: Ratio > 1.2 (supply exceeds demand by 20%+)
- `"High Demand"`: Ratio < 0.8 (demand exceeds supply by 20%+)
- `"Balanced"`: Ratio between 0.8 and 1.2

---

#### 5. Market Trends
**Endpoint:** `GET /api/market-analysis/market-trends`

**Description:** Gets market trends over time with daily breakdown.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `ProductId` | long? | No | null | Filter by product ID |
| `days` | int | No | 30 | Number of days to analyze |

**Response:**
```json
{
  "success": true,
  "data": {
    "productName": "طماطم",
    "governorateId": 1,
    "startDate": "2025-10-16T00:00:00Z",
    "endDate": "2025-11-15T00:00:00Z",
    "dailyTrends": [
      {
        "date": "2025-11-01T00:00:00Z",
        "averagePrice": 24.50,
        "totalVolume": 500.0,
        "transactionCount": 25
      }
    ],
    "summary": {
      "averagePriceChange": 2.50,
      "volumeChange": 500.0,
      "priceTrend": "Increasing",
      "volumeTrend": "Increasing"
    }
  },
  "message": "Market trends retrieved successfully"
}
```

**Trend Calculation:**
- Compares first 7 days vs last 7 days
- Price trend: "Increasing", "Decreasing", or "Stable"
- Volume trend: "Increasing", "Decreasing", or "Stable"

---

#### 6. Top Traded Products
**Endpoint:** `GET /api/market-analysis/top-products`

**Description:** Gets top traded products by volume or value.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `topN` | int | No | 10 | Number of top products to return |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": 1,
      "productName": "طماطم",
      "totalVolume": 5000.5,
      "totalValue": 125000.00,
      "transactionCount": 125
    }
  ],
  "message": "Top products retrieved successfully"
}
```

---

#### 7. Price Forecast
**Endpoint:** `GET /api/market-analysis/price-forecast`

**Description:** Forecasts future prices based on historical data using linear regression.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long | Yes | - | Product ID to forecast |
| `governorate` | long? | No | null | Filter by governorate ID |
| `forecastDays` | int | No | 30 | Number of days to forecast |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": 1,
      "productName": "طماطم",
      "governorateId": 1,
      "currentPrice": 25.00,
      "forecastedPrice": 26.50,
      "changePercentage": 6.0,
      "trend": "Increasing",
      "forecastDate": "2025-11-16T00:00:00Z",
      "confidenceLevel": 98.0
    }
  ],
  "message": "Price forecast generated successfully"
}
```

**Forecast Algorithm:**
- Uses last 90 days of historical data
- Calculates daily price change trend
- Projects future prices based on trend
- Confidence decreases by 2% per day (100% for day 1, 98% for day 2, etc.)

---

### Chart-Specific Endpoints

All chart endpoints are under `/api/market-analysis/charts/`

#### 1. Price Trends Chart (Line/Area Chart)
**Endpoint:** `GET /api/market-analysis/charts/price-trends`

**Description:** Time-series data showing price trends with min, max, and average prices.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long? | No | null | Filter by product ID |
| `governorate` | long? | No | null | Filter by governorate ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |
| `groupBy` | string | No | "day" | "day", "week", or "month" |

**Response:**
```json
{
  "success": true,
  "data": {
    "averagePrice": [
      { "date": "2025-11-01T00:00:00Z", "value": 25.50 },
      { "date": "2025-11-02T00:00:00Z", "value": 26.00 }
    ],
    "minPrice": [
      { "date": "2025-11-01T00:00:00Z", "value": 22.00 },
      { "date": "2025-11-02T00:00:00Z", "value": 23.00 }
    ],
    "maxPrice": [
      { "date": "2025-11-01T00:00:00Z", "value": 28.00 },
      { "date": "2025-11-02T00:00:00Z", "value": 29.00 }
    ],
    "productName": "طماطم",
    "governorate": 1
  },
  "message": "Price trends chart data retrieved"
}
```

**Best For:** Line charts, Area charts, Multi-line charts

---

#### 2. Volume by Governorate (Bar/Pie Chart)
**Endpoint:** `GET /api/market-analysis/charts/volume-by-governorate`

**Description:** Sales volume distribution across different governorates.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long? | No | null | Filter by product ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      { "category": "1", "value": 1500.50 },
      { "category": "2", "value": 1200.00 }
    ],
    "totalVolume": 2700.50,
    "productName": "طماطم"
  },
  "message": "Volume by governorate chart data retrieved"
}
```

**Best For:** Bar charts, Horizontal bar charts, Pie charts, Donut charts

---

#### 3. Transaction Type Distribution (Pie/Donut Chart)
**Endpoint:** `GET /api/market-analysis/charts/transaction-type-distribution`

**Description:** Distribution of transactions by type (direct, auction, tender).

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      { "category": "direct", "value": 150 },
      { "category": "auction", "value": 85 },
      { "category": "tender", "value": 65 }
    ],
    "totalTransactions": 300,
    "governorate": 1
  },
  "message": "Transaction type distribution retrieved"
}
```

**Best For:** Pie charts, Donut charts

---

#### 4. Top Products by Revenue (Bar Chart)
**Endpoint:** `GET /api/market-analysis/charts/top-products-by-revenue`

**Description:** Top-selling products ranked by revenue.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `topN` | int | No | 10 | Number of top products |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "productId": 1,
        "productName": "طماطم",
        "revenue": 45000.00,
        "volume": 2500.00,
        "transactionCount": 150
      }
    ],
    "totalRevenue": 125000.00,
    "governorate": 1
  },
  "message": "Top products by revenue retrieved"
}
```

**Best For:** Horizontal bar charts, Stacked bar charts

---

#### 5. Price Comparison by Governorate (Grouped Bar Chart)
**Endpoint:** `GET /api/market-analysis/charts/price-comparison-by-governorate`

**Description:** Compares prices for a specific product across different governorates.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long | Yes | - | Product ID to compare |
| `date` | DateTime? | No | today | Date for comparison |

**Response:**
```json
{
  "success": true,
  "data": {
    "productName": "طماطم",
    "prices": [
      {
        "governorate": 1,
        "averagePrice": 25.50,
        "minPrice": 22.00,
        "maxPrice": 28.00
      }
    ],
    "date": "2025-11-15T00:00:00Z"
  },
  "message": "Price comparison by governorate retrieved"
}
```

**Best For:** Grouped bar charts, Multi-series bar charts

---

#### 6. Sales Heatmap (Heatmap/Calendar Chart)
**Endpoint:** `GET /api/market-analysis/charts/sales-heatmap`

**Description:** Daily sales data for the entire year, perfect for heatmap visualizations.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long? | No | null | Filter by product ID |
| `governorate` | long? | No | null | Filter by governorate ID |
| `year` | int? | No | current year | Year for heatmap |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "date": "2025-01-01T00:00:00Z",
        "value": 12500.00,
        "intensity": "high"
      }
    ],
    "year": 2025,
    "minValue": 1000.00,
    "maxValue": 50000.00,
    "productName": "طماطم",
    "governorate": 1
  },
  "message": "Sales heatmap data retrieved"
}
```

**Intensity Levels:**
- `"high"`: Value > 70% of max
- `"medium"`: Value between 30% and 70% of max
- `"low"`: Value < 30% of max

**Best For:** Heatmaps, Calendar charts, Activity maps

---

#### 7. Supply vs Demand Trends (Multi-line Chart)
**Endpoint:** `GET /api/market-analysis/charts/supply-demand-trends`

**Description:** Shows supply and demand trends over time for a specific product.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long | Yes | - | Product ID to analyze |
| `governorate` | long? | No | null | Filter by governorate ID |
| `days` | int | No | 30 | Number of days |

**Response:**
```json
{
  "success": true,
  "data": {
    "supply": [
      { "date": "2025-11-01T00:00:00Z", "value": 1500.00 }
    ],
    "demand": [
      { "date": "2025-11-01T00:00:00Z", "value": 1200.00 }
    ],
    "productName": "طماطم",
    "governorate": 1
  },
  "message": "Supply vs demand trends retrieved"
}
```

**Data Sources:**
- **Supply**: From `DirectListings` (available quantity)
- **Demand**: From `SalesTransactions` (sold quantity)

**Best For:** Multi-line charts, Area charts, Dual-axis charts

---

#### 8. Market Share by Product (Pie/Treemap Chart)
**Endpoint:** `GET /api/market-analysis/charts/market-share-by-product`

**Description:** Shows market share distribution across different products.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "productId": 1,
        "productName": "طماطم",
        "value": 45000.00,
        "percentage": 35.50,
        "category": "خضروات"
      }
    ],
    "totalValue": 125000.00,
    "governorate": 1
  },
  "message": "Market share by product retrieved"
}
```

**Best For:** Pie charts, Donut charts, Treemap charts

---

#### 9. Daily Sales Sparkline (Sparkline/Mini Chart)
**Endpoint:** `GET /api/market-analysis/charts/daily-sales-sparkline`

**Description:** Compact daily sales data perfect for small charts and KPI indicators.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long? | No | null | Filter by product ID |
| `governorate` | long? | No | null | Filter by governorate ID |
| `days` | int | No | 7 | Number of days |

**Response:**
```json
{
  "success": true,
  "data": {
    "values": [1200.50, 1350.00, 1400.25, 1380.00, 1500.00, 1450.50, 1600.00],
    "dates": ["2025-11-09T00:00:00Z", "2025-11-10T00:00:00Z", ...],
    "currentValue": 1600.00,
    "changePercentage": 10.32,
    "trend": "up"
  },
  "message": "Daily sales sparkline data retrieved"
}
```

**Trend Values:**
- `"up"`: Change > 2%
- `"down"`: Change < -2%
- `"stable"`: Change between -2% and 2%

**Best For:** Sparklines, Mini line charts, KPI indicators

---

#### 10. Price Volatility (Candlestick/Box Plot)
**Endpoint:** `GET /api/market-analysis/charts/price-volatility`

**Description:** Provides OHLC (Open, High, Low, Close) data for price volatility analysis.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `ProductId` | long | Yes | - | Product ID to analyze |
| `governorate` | long? | No | null | Filter by governorate ID |
| `startDate` | DateTime? | No | 30 days ago | Start date |
| `endDate` | DateTime? | No | today | End date |
| `groupBy` | string | No | "day" | "day", "week", or "month" |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "date": "2025-11-01T00:00:00Z",
        "open": 24.50,
        "close": 26.00,
        "high": 27.00,
        "low": 23.50,
        "averagePrice": 25.25,
        "transactionCount": 45
      }
    ],
    "productName": "طماطم",
    "governorate": 1,
    "overallVolatility": 1.85
  },
  "message": "Price volatility data retrieved"
}
```

**Volatility Calculation:**
- Standard deviation of all prices in the period
- Higher value = more price volatility

**Best For:** Candlestick charts, Box plots, Range charts

---

#### 11. Dashboard Summary (KPI Cards)
**Endpoint:** `GET /api/market-analysis/charts/dashboard-summary`

**Description:** Comprehensive summary statistics for dashboard KPI cards.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | long? | No | null | Filter by governorate ID |

**Response:**
```json
{
  "success": true,
  "data": {
    "totalRevenue": {
      "title": "Total Revenue",
      "value": 125000.00,
      "unit": "EGP",
      "changePercentage": 15.50,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "totalVolume": {
      "title": "Total Volume",
      "value": 5000.5,
      "unit": "kg",
      "changePercentage": 10.25,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "totalTransactions": {
      "title": "Total Transactions",
      "value": 125,
      "unit": "transactions",
      "changePercentage": 8.50,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "averagePrice": {
      "title": "Average Price",
      "value": 25.00,
      "unit": "EGP/kg",
      "changePercentage": 3.24,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "activeProducts": {
      "title": "Active Products",
      "value": 45,
      "unit": "products",
      "changePercentage": 5.00,
      "trend": "up",
      "comparisonPeriod": "vs last 30 days"
    },
    "topGovernorate": {
      "title": "Top Governorate",
      "value": 0,
      "unit": "governerate",
      "changePercentage": 0,
      "trend": "stable"
    },
    "revenueSparkline": [
      { "date": "2025-11-09T00:00:00Z", "value": 1200.50 }
    ],
    "topProducts": [
      { "category": "طماطم", "value": 45000.00 }
    ]
  },
  "message": "Dashboard summary retrieved"
}
```

**Best For:** Dashboard KPI cards, Summary widgets, Statistics panels

---

### Filter Endpoints

#### Get Available Filters
**Endpoint:** `GET /api/market-analysis/filters/available`

**Description:** Gets all available filter options for the user to choose from.

**Response:**
```json
{
  "success": true,
  "data": {
    "governorates": [1, 2, 3],
    "products": [
      {
        "productId": 1,
        "nameAr": "طماطم",
        "nameEn": "Tomato",
        "category": "خضروات"
      }
    ],
    "categories": ["خضروات", "فواكه"],
    "transactionTypes": ["direct", "auction", "tender"],
    "availableDateRange": {
      "minDate": "2024-01-01T00:00:00Z",
      "maxDate": "2025-11-15T00:00:00Z"
    },
    "priceRange": {
      "minPrice": 10.00,
      "maxPrice": 100.00
    },
    "volumeRange": {
      "minVolume": 1.0,
      "maxVolume": 10000.0
    }
  },
  "message": "Available filters retrieved"
}
```

---

#### Get Governorates with Data
**Endpoint:** `GET /api/market-analysis/filters/governorates`

**Description:** Gets list of governorates that have sales data.

**Response:**
```json
{
  "success": true,
  "data": [1, 2, 3, 4, 5],
  "message": "Governorates retrieved"
}
```

---

#### Get Products with Data
**Endpoint:** `GET /api/market-analysis/filters/products`

**Description:** Gets list of products that have sales data.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `category` | string? | No | Filter by category |
| `governorate` | long? | No | Filter by governorate ID |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": 1,
      "nameAr": "طماطم",
      "nameEn": "Tomato",
      "category": "خضروات"
    }
  ],
  "message": "Products retrieved"
}
```

---

#### Get Categories
**Endpoint:** `GET /api/market-analysis/filters/categories`

**Description:** Gets list of all product categories.

**Response:**
```json
{
  "success": true,
  "data": ["خضروات", "فواكه", "حبوب"],
  "message": "Categories retrieved"
}
```

---

#### Get Available Date Range
**Endpoint:** `GET /api/market-analysis/filters/date-range`

**Description:** Gets the available date range for filtering.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ProductId` | long? | No | Filter by product ID |
| `governorate` | long? | No | Filter by governorate ID |

**Response:**
```json
{
  "success": true,
  "data": {
    "minDate": "2024-01-01T00:00:00Z",
    "maxDate": "2025-11-15T00:00:00Z"
  },
  "message": "Date range retrieved"
}
```

---

#### Validate Filters
**Endpoint:** `POST /api/market-analysis/filters/validate`

**Description:** Validates filter parameters before querying.

**Request Body:**
```json
{
  "startDate": "2025-11-01T00:00:00Z",
  "endDate": "2025-11-15T00:00:00Z",
  "governorate": 1,
  "productId": 1,
  "productIds": [1, 2, 3],
  "transactionType": "direct",
  "category": "خضروات",
  "minPrice": 10.00,
  "maxPrice": 100.00,
  "minQuantity": 1.0,
  "maxQuantity": 1000.0
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "isValid": true,
    "errors": [],
    "warnings": ["Date range exceeds 1 year. Query may be slow."]
  },
  "message": "Filter validation completed"
}
```

---

### Backfill Endpoints

#### Backfill Sales Transactions
**Endpoint:** `POST /api/market-analysis/backfill/sales-transactions`

**Description:** Backfills `SalesTransactions` table from existing Orders, Auctions, and Tenders.

**Response:**
```json
{
  "success": true,
  "data": {
    "ordersProcessed": 150,
    "auctionsProcessed": 45,
    "tendersProcessed": 12,
    "totalTransactionsCreated": 207,
    "errors": []
  },
  "message": "Sales transactions backfill completed"
}
```

---

#### Backfill Market Prices
**Endpoint:** `POST /api/market-analysis/backfill/market-prices`

**Description:** Backfills `MarketPrices` table from existing sales data.

**Response:**
```json
{
  "success": true,
  "data": {
    "pricesCreated": 1250,
    "errors": []
  },
  "message": "Market prices backfill completed"
}
```

---

#### Backfill All Data
**Endpoint:** `POST /api/market-analysis/backfill/all`

**Description:** Backfills all market analysis tables from existing data.

**Response:**
```json
{
  "success": true,
  "data": {
    "salesTransactions": { "ordersProcessed": 150, "auctionsProcessed": 45, "tendersProcessed": 12, "totalTransactionsCreated": 207 },
    "marketPrices": { "pricesCreated": 1250 },
    "errors": []
  },
  "message": "Complete data backfill finished"
}
```

---

## Dashboard System

> **Note:** This section documents **Admin/Government Dashboard** endpoints. These endpoints are **NOT available** to regular users. Non-admin users should use the [Non-Admin User Analysis & Charts](#non-admin-user-analysis--charts) endpoints instead.

### Dashboard Endpoints

#### Auto-Fill Dashboard
**Endpoint:** `GET /api/gov/dashboard/auto-fill`

**Description:** Single endpoint to load all essential dashboard data for initial page render.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `governorate` | string? | No | null | Filter by governorate name |
| `governorateId` | long? | No | null | Filter by governorate ID |
| `days` | int | No | 30 | Number of days for historical data |

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalUsers": 1250,
      "totalFarms": 450,
      "activeListings": 320,
      "openAuctions": 45,
      "openTenders": 12,
      "totalInventory": 125000.5,
      "newUsersToday": 8,
      "activeUsers30Days": 845
    },
    "salesMetrics": {
      "today": {
        "revenue": 45200.50,
        "transactions": 125
      },
      "yesterday": {
        "revenue": 42100.00,
        "transactions": 118
      },
      "revenueChange": 7.36,
      "transactionsChange": 5.93
    },
    "marketAnalysis": {
      "totalRevenue": { ... },
      "totalVolume": { ... },
      "totalTransactions": { ... },
      "averagePrice": { ... },
      "activeProducts": { ... },
      "topGovernorate": { ... },
      "revenueSparkline": [...],
      "topProducts": [...]
    },
    "topProducts": [
      {
        "productId": 1,
        "nameAr": "طماطم",
        "nameEn": "Tomato",
        "totalVolume": 5000.5,
        "totalRevenue": 125000.00,
        "avgPrice": 25.00,
        "transactions": 125
      }
    ],
    "transactionsByType": [
      {
        "type": "direct",
        "count": 856,
        "value": 2500000.00
      },
      {
        "type": "auction",
        "count": 234,
        "value": 850000.00
      },
      {
        "type": "tender",
        "count": 45,
        "value": 350000.00
      }
    ],
    "topGovernorates": [
      {
        "governorateId": 1,
        "governorate": "دمشق",
        "totalVolume": 15000.0,
        "totalValue": 3500000.00,
        "transactions": 1250
      }
    ],
    "recentActivity": {
      "auctions": [...],
      "tenders": [...],
      "listings": [...]
    },
    "inventory": {
      "total": 125000.5,
      "lowStockProducts": [...]
    },
    "priceTrends": [
      {
        "date": "2025-11-05",
        "avgPrice": 24.50
      }
    ],
    "period": {
      "startDate": "2025-10-13",
      "endDate": "2025-11-12",
      "days": 30
    }
  },
  "message": "Dashboard data retrieved successfully"
}
```

---

#### Market Overview
**Endpoint:** `GET /api/gov/dashboard/overview`

**Description:** Comprehensive market metrics with period-over-period comparisons.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `governorate` | string? | No | Filter by governorate name |
| `governorateId` | long? | No | Filter by governorate ID |

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "days": 30,
      "startDate": "2025-10-13",
      "endDate": "2025-11-12"
    },
    "metrics": {
      "revenue": {
        "current": 3500000.00,
        "previous": 3200000.00,
        "change": 9.38,
        "trend": "up"
      },
      "volume": {
        "current": 125000.5,
        "previous": 118000.0,
        "change": 5.93,
        "trend": "up"
      },
      "transactions": {
        "current": 1250,
        "previous": 1180,
        "change": 5.93,
        "trend": "up"
      },
      "averagePrice": {
        "current": 28.00,
        "previous": 27.12,
        "change": 3.24,
        "trend": "up"
      }
    },
    "marketShare": [
      {
        "type": "direct",
        "count": 856,
        "volume": 85000.0,
        "revenue": 2500000.00,
        "percentage": 71.43
      }
    ],
    "activeEntities": {
      "farms": 420,
      "users": 845,
      "products": 156
    },
    "governorate": "دمشق"
  },
  "message": "Market overview retrieved successfully"
}
```

---

#### Real-Time Data
**Endpoint:** `GET /api/gov/dashboard/real-time`

**Description:** Live dashboard data for real-time monitoring (poll every 5-30 seconds).

**Response:**
```json
{
  "success": true,
  "data": {
    "timestamp": "2025-11-12T14:30:25.123Z",
    "recentTransactions": [
      {
        "transactionId": 12345,
        "productName": "طماطم",
        "quantity": 250.0,
        "unitPrice": 25.00,
        "totalAmount": 6250.00,
        "transactionType": "direct",
        "governorate": "دمشق",
        "sellerName": "أحمد علي",
        "buyerName": "سارة محمد",
        "createdAt": "2025-11-12T14:28:15.000Z"
      }
    ],
    "activeBids": [
      {
        "bidId": 5678,
        "auctionId": 234,
        "cropName": "خيار",
        "bidderName": "عمر حسن",
        "bidAmount": 5000.00,
        "createdAt": "2025-11-12T14:25:00.000Z"
      }
    ],
    "todayStats": {
      "newUsers": 8,
      "newListings": 45,
      "newAuctions": 12,
      "newTenders": 3,
      "newOrders": 125,
      "totalBids": 456,
      "totalOffers": 89
    },
    "openNow": {
      "auctions": 45,
      "tenders": 12,
      "listings": 320
    },
    "systemHealth": {
      "totalUsers": 1250,
      "activeUsersToday": 342,
      "totalProducts": 156,
      "totalFarms": 450,
      "activeFarms": 420,
      "pendingPayments": 23
    }
  },
  "message": "Real-time data retrieved successfully"
}
```

---

#### Analytics Breakdown
**Endpoint:** `GET /api/gov/dashboard/analytics/breakdown`

**Description:** Flexible analytics endpoint for drilling down into specific dimensions.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `groupBy` | string | No | "product" | "product", "governorate", "category", "type" |
| `governorate` | string? | No | null | Filter by governorate name |
| `governorateId` | long? | No | null | Filter by governorate ID |
| `days` | int | No | 30 | Number of days for analysis |
| `topN` | int | No | 10 | Number of top results to return |

**Response (varies by groupBy):**

**By Product:**
```json
{
  "success": true,
  "data": [
    {
      "productId": 1,
      "name": "طماطم",
      "category": "خضروات",
      "totalVolume": 5000.5,
      "totalRevenue": 125000.00,
      "avgPrice": 25.00,
      "transactions": 125,
      "minPrice": 20.00,
      "maxPrice": 30.00
    }
  ],
  "message": "Analytics breakdown by product retrieved successfully"
}
```

**By Governorate:**
```json
{
  "success": true,
  "data": [
    {
      "governorateId": 1,
      "governorate": "دمشق",
      "totalVolume": 15000.0,
      "totalRevenue": 3500000.00,
      "avgPrice": 28.00,
      "transactions": 1250,
      "uniqueProducts": 45
    }
  ],
  "message": "Analytics breakdown by governorate retrieved successfully"
}
```

**By Category:**
```json
{
  "success": true,
  "data": [
    {
      "category": "خضروات",
      "totalVolume": 25000.0,
      "totalRevenue": 5000000.00,
      "avgPrice": 26.50,
      "transactions": 1850,
      "uniqueProducts": 28
    }
  ],
  "message": "Analytics breakdown by category retrieved successfully"
}
```

**By Transaction Type:**
```json
{
  "success": true,
  "data": [
    {
      "type": "direct",
      "totalVolume": 85000.0,
      "totalRevenue": 2500000.00,
      "avgPrice": 29.41,
      "transactions": 856
    }
  ],
  "message": "Analytics breakdown by type retrieved successfully"
}
```

---

#### Supply Chain Analytics
**Endpoint:** `GET /api/gov/dashboard/analytics/supply-chain`

**Description:** End-to-end supply chain metrics from farm to market.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `days` | int | No | 30 | Number of days for analysis |

**Response:**
```json
{
  "success": true,
  "data": {
    "period": {
      "days": 30,
      "startDate": "2025-10-13",
      "endDate": "2025-11-12"
    },
    "production": {
      "total": 150000.0,
      "byGovernorate": [
        {
          "governorate": "ريف دمشق",
          "quantity": 50000.0,
          "farms": 120
        }
      ]
    },
    "sales": {
      "total": 125000.0,
      "efficiency": 83.33
    },
    "inventory": {
      "current": 125000.5,
      "turnoverRate": 100.00
    },
    "logistics": {
      "activeTransports": 45,
      "completedTransports": 234
    },
    "waste": {
      "estimatedUnsold": 15000.0,
      "wastePercentage": 10.00
    }
  },
  "message": "Supply chain analytics retrieved successfully"
}
```

**Metrics Explained:**
- **Sales Efficiency**: (Total Sales / Total Production) × 100
- **Turnover Rate**: (Total Sales / Current Inventory) × 100
- **Waste Percentage**: (Unsold Listings / Total Production) × 100

---

### Legacy Dashboard Endpoints

#### Get KPIs
**Endpoint:** `GET /api/gov/dashboard/kpis`

**Description:** Basic KPIs for a specific date.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `date` | DateTime? | No | Date for KPIs (default: today) |

**Response:**
```json
{
  "totalSalesToday": 45200.50,
  "topCrops": [
    {
      "crop": "طماطم",
      "qty": 5000.5
    }
  ],
  "availableCropsQty": 125000.5,
  "sold30DaysQty": 118000.0,
  "stockTurnover": 0.850
}
```

---

#### Get Map Data
**Endpoint:** `GET /api/gov/dashboard/map`

**Description:** Governorate-level data for map visualization.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `date` | DateTime? | No | Date for map data (default: today) |

**Response:**
```json
[
  {
    "governorate": "دمشق",
    "offeredQty": 15000.0,
    "soldQty": 0,
    "avgPrices": []
  }
]
```

---

#### Export Map Data
**Endpoint:** `GET /api/gov/dashboard/map/export`

**Description:** Export map data as CSV.

**Query Parameters:**
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `date` | DateTime? | No | today | Date for export |
| `format` | string | No | "csv" | Export format |

**Returns:** CSV file download

---

#### User-Specific Endpoints

**Get User Summary**
**Endpoint:** `GET /api/gov/dashboard/user/summary`

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `userId` | long | Yes | User ID |
| `from` | DateTime? | No | Start date (default: 30 days ago) |
| `to` | DateTime? | No | End date (default: today) |

**Response:**
```json
{
  "period": {
    "from": "2025-10-13T00:00:00Z",
    "to": "2025-11-12T00:00:00Z"
  },
  "auctions": {
    "openAuctions": 5,
    "closedAuctions": 10,
    "totalBidsOnAuctions": 45,
    "winningSum": 50000.00
  },
  "tenders": {
    "openTenders": 2,
    "closedTenders": 8,
    "offersReceived": 25,
    "awardedCount": 5,
    "awardedValue": 75000.00
  },
  "directSale": {
    "listings": {
      "listingsCreated": 20,
      "activeListings": 15,
      "archivedListings": 5
    },
    "seller": {
      "soldOrdersCount": 30,
      "soldValue": 100000.00
    },
    "buyer": {
      "boughtOrdersCount": 25,
      "boughtValue": 80000.00
    }
  }
}
```

**Get User Auctions**
**Endpoint:** `GET /api/gov/dashboard/user/auctions`

**Get User Tenders**
**Endpoint:** `GET /api/gov/dashboard/user/tenders`

**Get User Direct Sales**
**Endpoint:** `GET /api/gov/dashboard/user/direct`

---

## Chart Types & Visualizations

### Chart Type Recommendations

| Chart Type | Best Endpoint | Use Case | Example Library |
|------------|---------------|----------|-----------------|
| **Line Chart** | `price-trends` | Show price changes over time | Chart.js, Recharts |
| **Area Chart** | `price-trends`, `supply-demand-trends` | Show trends with filled areas | ApexCharts, Recharts |
| **Bar Chart** | `top-products-by-revenue`, `volume-by-governorate` | Compare products/categories | Chart.js, ApexCharts |
| **Horizontal Bar** | `top-products-by-revenue` | Rank products by value | Chart.js, Recharts |
| **Pie Chart** | `transaction-type-distribution`, `market-share-by-product` | Show proportions/percentages | Chart.js, ApexCharts |
| **Donut Chart** | `transaction-type-distribution`, `market-share-by-product` | Show proportions with center | Chart.js, ApexCharts |
| **Heatmap** | `sales-heatmap` | Visualize patterns over time | ApexCharts, D3.js |
| **Calendar Chart** | `sales-heatmap` | Daily activity calendar | D3.js, FullCalendar |
| **Candlestick** | `price-volatility` | Show price ranges and volatility | ApexCharts, TradingView |
| **Box Plot** | `price-volatility` | Show price distribution | Plotly, D3.js |
| **Sparkline** | `daily-sales-sparkline` | Quick KPI indicators | ApexCharts, Chart.js |
| **Multi-line Chart** | `supply-demand-trends` | Compare multiple metrics | Chart.js, Recharts |
| **Grouped Bar** | `price-comparison-by-governorate` | Compare across categories | Chart.js, ApexCharts |
| **Treemap** | `market-share-by-product` | Show market distribution | D3.js, ApexCharts |

---

## Data Transfer Objects (DTOs)

### MarketAnalysisRequest
```csharp
public record MarketAnalysisRequest(
    long? Governorate = null,
    long? ProductId = null,
    string? ProductName = null,
    DateTime? StartDate = null,
    DateTime? EndDate = null,
    string? AnalysisType = null
);
```

### MarketAnalysisResponse
```csharp
public record MarketAnalysisResponse(
    long? GovernorateId,
    string ProductName,
    long ProductId,
    decimal TotalVolume,
    decimal AveragePrice,
    decimal MinPrice,
    decimal MaxPrice,
    int TransactionCount,
    decimal MarketValue,
    DateTime AnalysisDate
);
```

### SupplyDemandAnalysis
```csharp
public record SupplyDemandAnalysis(
    string ProductName,
    long? GovernorateId,
    decimal TotalSupply,
    decimal TotalDemand,
    decimal SupplyDemandRatio,
    string MarketStatus  // "Oversupply", "High Demand", "Balanced"
);
```

### PriceForecast
```csharp
public record PriceForecast(
    long ProductId,
    string ProductName,
    long? GovernorateId,
    decimal CurrentPrice,
    decimal ForecastedPrice,
    decimal ChangePercentage,
    string Trend,  // "Increasing", "Decreasing", "Stable"
    DateTime ForecastDate,
    decimal ConfidenceLevel  // 0-100
);
```

### MarketTrendsResponse
```csharp
public record MarketTrendsResponse(
    string ProductName,
    long? GovernorateId,
    DateTime StartDate,
    DateTime EndDate,
    List<DailyTrend> DailyTrends,
    TrendSummary Summary
);

public record DailyTrend(
    DateTime Date,
    decimal AveragePrice,
    decimal TotalVolume,
    int TransactionCount
);

public record TrendSummary(
    decimal AveragePriceChange,
    decimal VolumeChange,
    string PriceTrend,  // "Increasing", "Decreasing", "Stable"
    string VolumeTrend
);
```

### Chart DTOs

#### PriceTrendsChartData
```csharp
public record PriceTrendsChartData(
    List<TimeSeriesDataPoint> AveragePrice,
    List<TimeSeriesDataPoint> MinPrice,
    List<TimeSeriesDataPoint> MaxPrice,
    string? ProductName = null,
    long? Governorate = null
);

public record TimeSeriesDataPoint(
    DateTime Date,
    decimal Value,
    string? Label = null
);
```

#### VolumeByGovernorateChartData
```csharp
public record VolumeByGovernorateChartData(
    List<CategoryValuePair> Data,
    decimal TotalVolume,
    string? ProductName = null
);

public record CategoryValuePair(
    string Category,
    decimal Value,
    string? Label = null,
    string? Color = null
);
```

#### TransactionTypeDistributionChartData
```csharp
public record TransactionTypeDistributionChartData(
    List<CategoryValuePair> Data,
    int TotalTransactions,
    long? Governorate = null
);
```

#### TopProductsChartData
```csharp
public record TopProductsChartData(
    List<ProductRevenueData> Products,
    decimal TotalRevenue,
    long? Governorate = null
);

public record ProductRevenueData(
    long ProductId,
    string ProductName,
    decimal Revenue,
    decimal Volume,
    int TransactionCount
);
```

#### PriceComparisonChartData
```csharp
public record PriceComparisonChartData(
    string ProductName,
    List<GovernoratePrice> Prices,
    DateTime Date
);

public record GovernoratePrice(
    long? Governorate,
    decimal AveragePrice,
    decimal MinPrice,
    decimal MaxPrice
);
```

#### SalesHeatmapChartData
```csharp
public record SalesHeatmapChartData(
    List<HeatmapDataPoint> Data,
    int Year,
    decimal MinValue,
    decimal MaxValue,
    string? ProductName = null,
    long? Governorate = null
);

public record HeatmapDataPoint(
    DateTime Date,
    decimal Value,
    string? Intensity = null  // "low", "medium", "high"
);
```

#### MultiSeriesTimeData (Supply/Demand)
```csharp
public record MultiSeriesTimeData(
    List<TimeSeriesDataPoint> Supply,
    List<TimeSeriesDataPoint> Demand,
    string ProductName,
    long? Governorate = null
);
```

#### MarketShareChartData
```csharp
public record MarketShareChartData(
    List<MarketShareItem> Items,
    decimal TotalValue,
    long? Governorate = null
);

public record MarketShareItem(
    long ProductId,
    string ProductName,
    decimal Value,
    decimal Percentage,
    string? Category = null
);
```

#### SparklineData
```csharp
public record SparklineData(
    List<decimal> Values,
    List<DateTime> Dates,
    decimal CurrentValue,
    decimal ChangePercentage,
    string Trend  // "up", "down", "stable"
);
```

#### PriceVolatilityChartData
```csharp
public record PriceVolatilityChartData(
    List<PriceVolatilityDataPoint> Data,
    string ProductName,
    long? Governorate = null,
    decimal OverallVolatility = 0
);

public record PriceVolatilityDataPoint(
    DateTime Date,
    decimal Open,
    decimal Close,
    decimal High,
    decimal Low,
    decimal AveragePrice,
    int TransactionCount
);
```

#### DashboardSummaryData
```csharp
public record DashboardSummaryData(
    KpiCard TotalRevenue,
    KpiCard TotalVolume,
    KpiCard TotalTransactions,
    KpiCard AveragePrice,
    KpiCard ActiveProducts,
    KpiCard TopGovernorate,
    List<TimeSeriesDataPoint> RevenueSparkline,
    List<CategoryValuePair> TopProducts
);

public record KpiCard(
    string Title,
    decimal Value,
    string Unit,
    decimal ChangePercentage,
    string Trend,  // "up", "down", "stable"
    string? ComparisonPeriod = null
);
```

### Filter DTOs

#### ChartFilterRequest
```csharp
public record ChartFilterRequest
{
    public DateTime? StartDate { get; init; }
    public DateTime? EndDate { get; init; }
    public long? Governorate { get; init; }
    public long? ProductId { get; init; }
    public List<long?>? Governorates { get; init; }
    public List<long>? ProductIds { get; init; }
    public string? TransactionType { get; init; }
    public string? Category { get; init; }
    public decimal? MinPrice { get; init; }
    public decimal? MaxPrice { get; init; }
    public decimal? MinQuantity { get; init; }
    public decimal? MaxQuantity { get; init; }
}
```

#### AvailableFiltersResponse
```csharp
public record AvailableFiltersResponse(
    List<long?> Governorates,
    List<ProductFilterItem> Products,
    List<string> Categories,
    List<string> TransactionTypes,
    DateRange AvailableDateRange,
    PriceRange PriceRange,
    VolumeRange VolumeRange
);

public record ProductFilterItem(
    long ProductId,
    string NameAr,
    string NameEn,
    string Category
);

public record DateRange(
    DateTime MinDate,
    DateTime MaxDate
);

public record PriceRange(
    decimal MinPrice,
    decimal MaxPrice
);

public record VolumeRange(
    decimal MinVolume,
    decimal MaxVolume
);
```

---

## Service Layer

### IMarketAnalysisService Interface

**Location:** `SouqAlHal.Application/Services/MarketAnalysis/IMarketAnalysisService.cs`

**Core Analysis Methods:**
- `GetComprehensiveMarketAnalysisAsync()` - Complete analysis
- `GetVolumeAnalysisAsync()` - Volume analysis
- `GetPriceAnalysisAsync()` - Price analysis
- `GetSupplyDemandAnalysisAsync()` - Supply/demand analysis
- `GetMarketTrendsAsync()` - Market trends
- `GetTopTradedProductsAsync()` - Top products
- `GetPriceForecastAsync()` - Price forecasting

**Filter Methods:**
- `GetAvailableFiltersAsync()` - All available filters
- `GetGovernoratesWithDataAsync()` - Governorates with data
- `GetProductsWithDataAsync()` - Products with data
- `GetCategoriesAsync()` - Product categories
- `GetAvailableDateRangeAsync()` - Available date range
- `ValidateFiltersAsync()` - Validate filter parameters

**Chart Methods:**
- `GetPriceTrendsChartDataAsync()` - Price trends chart
- `GetVolumeByGovernorateChartDataAsync()` - Volume by governorate
- `GetTransactionTypeDistributionChartDataAsync()` - Transaction type distribution
- `GetTopProductsByRevenueChartDataAsync()` - Top products by revenue
- `GetPriceComparisonByGovernorateChartDataAsync()` - Price comparison
- `GetSalesHeatmapChartDataAsync()` - Sales heatmap
- `GetSupplyDemandTrendsChartDataAsync()` - Supply/demand trends
- `GetMarketShareByProductChartDataAsync()` - Market share
- `GetDailySalesSparklineDataAsync()` - Daily sales sparkline
- `GetPriceVolatilityChartDataAsync()` - Price volatility
- `GetDashboardSummaryDataAsync()` - Dashboard summary

---

## Request/Response Examples

### Example 1: Get Price Trends for Last 30 Days

```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/charts/price-trends?ProductId=1&governorate=1&groupBy=day" \
  -H "Authorization: Bearer {token}"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "averagePrice": [
      { "date": "2025-10-16T00:00:00Z", "value": 24.50 },
      { "date": "2025-10-17T00:00:00Z", "value": 25.00 }
    ],
    "minPrice": [...],
    "maxPrice": [...],
    "productName": "طماطم",
    "governorate": 1
  }
}
```

---

### Example 2: Get Top 10 Products by Revenue

```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/charts/top-products-by-revenue?governorate=1&topN=10" \
  -H "Authorization: Bearer {token}"
```

---

### Example 3: Get Supply vs Demand Trends

```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/charts/supply-demand-trends?ProductId=1&governorate=1&days=30" \
  -H "Authorization: Bearer {token}"
```

---

### Example 4: Get Comprehensive Market Analysis

```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/comprehensive-analysis?ProductId=1&Governorate=1&StartDate=2025-11-01&EndDate=2025-11-15" \
  -H "Authorization: Bearer {token}"
```

---

### Example 5: Get Dashboard Auto-Fill Data

```bash
curl -X GET "https://api.souqalhal.com/api/gov/dashboard/auto-fill?governorateId=1&days=30" \
  -H "Authorization: Bearer {token}"
```

---

### Example 6: Get Real-Time Dashboard Data

```bash
curl -X GET "https://api.souqalhal.com/api/gov/dashboard/real-time" \
  -H "Authorization: Bearer {token}"
```

---

### Example 7: Get Analytics Breakdown by Product

```bash
curl -X GET "https://api.souqalhal.com/api/gov/dashboard/analytics/breakdown?groupBy=product&governorateId=1&days=30&topN=10" \
  -H "Authorization: Bearer {token}"
```

---

### Example 8: Get Price Forecast

```bash
curl -X GET "https://api.souqalhal.com/api/market-analysis/price-forecast?ProductId=1&governorate=1&forecastDays=30" \
  -H "Authorization: Bearer {token}"
```

---

## Business Logic & Calculations

### Supply/Demand Ratio Calculation

```csharp
// Supply = Total quantity from DirectListings (available)
// Demand = Total quantity from SalesTransactions (sold)
var ratio = demand > 0 ? supply / demand : 0;

var status = ratio switch
{
    > 1.2m => "Oversupply",    // Supply exceeds demand by 20%+
    < 0.8m => "High Demand",   // Demand exceeds supply by 20%+
    _ => "Balanced"             // Ratio between 0.8 and 1.2
};
```

### Price Forecast Algorithm

```csharp
// 1. Get last 90 days of historical prices
var historicalPrices = await GetHistoricalPrices(productId, 90);

// 2. Calculate current price (average of last 7 days)
var currentPrice = historicalPrices.TakeLast(7).Average(p => p.UnitPrice);

// 3. Calculate price change trend
var first30DaysAvg = historicalPrices.Take(30).Average(p => p.UnitPrice);
var last30DaysAvg = historicalPrices.TakeLast(30).Average(p => p.UnitPrice);
var priceChange = last30DaysAvg - first30DaysAvg;
var dailyChange = priceChange / 30;

// 4. Project future prices
for (int i = 1; i <= forecastDays; i++)
{
    var forecastedPrice = currentPrice + (dailyChange * i);
    var changePercentage = ((forecastedPrice - currentPrice) / currentPrice) * 100;
    var confidence = Math.Max(0, 100 - (i * 2)); // Decreases by 2% per day
}
```

### Trend Calculation

```csharp
// Compare first 7 days vs last 7 days
var firstWeek = dailyTrends.Take(7).Average(dt => dt.AveragePrice);
var lastWeek = dailyTrends.TakeLast(7).Average(dt => dt.AveragePrice);
var priceChange = lastWeek - firstWeek;

var priceTrend = priceChange > 0 ? "Increasing" 
               : priceChange < 0 ? "Decreasing" 
               : "Stable";
```

### Volatility Calculation

```csharp
// Standard deviation of prices
var allPrices = data.Select(st => st.UnitPrice).ToList();
var avgPrice = allPrices.Average();
var variance = allPrices.Select(p => Math.Pow((double)(p - avgPrice), 2)).Average();
var volatility = (decimal)Math.Sqrt(variance);
```

### Market Share Calculation

```csharp
var totalValue = marketShareData.Sum(msd => msd.Value);
var percentage = totalValue > 0 ? (itemValue / totalValue) * 100 : 0;
```

### Period-over-Period Comparison

```csharp
// Current period (last 30 days)
var currentPeriod = data.Where(d => d.Date >= last30Days);

// Previous period (30-60 days ago)
var previousPeriod = data.Where(d => d.Date >= last60Days && d.Date < last30Days);

var currentValue = currentPeriod.Sum(d => d.Value);
var previousValue = previousPeriod.Sum(d => d.Value);
var change = previousValue > 0 ? ((currentValue - previousValue) / previousValue) * 100 : 0;
var trend = currentValue >= previousValue ? "up" : "down";
```

---

## Integration Examples

### React/TypeScript Example - Price Trends Chart

```typescript
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

function PriceTrendsChart({ productId, governorate }: Props) {
  const [data, setData] = useState<PriceTrendsChartData | null>(null);

  useEffect(() => {
    fetch(`/api/market-analysis/charts/price-trends?ProductId=${productId}&governorate=${governorate}`)
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          // Transform for Recharts
          const transformed = result.data.averagePrice.map((item, idx) => ({
            date: new Date(item.date).toLocaleDateString(),
            average: item.value,
            min: result.data.minPrice[idx].value,
            max: result.data.maxPrice[idx].value,
          }));
          setData(transformed);
        }
      });
  }, [productId, governorate]);

  return (
    <LineChart width={600} height={300} data={data}>
      <XAxis dataKey="date" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey="average" stroke="#8884d8" name="Average" />
      <Line type="monotone" dataKey="min" stroke="#82ca9d" name="Min" />
      <Line type="monotone" dataKey="max" stroke="#ffc658" name="Max" />
    </LineChart>
  );
}
```

### Chart.js Example - Transaction Type Distribution

```javascript
async function loadTransactionDistribution(governorate) {
  const response = await fetch(
    `/api/market-analysis/charts/transaction-type-distribution?governorate=${governorate}`
  );
  const result = await response.json();
  
  if (result.success) {
    const chartData = {
      labels: result.data.data.map(d => d.category),
      datasets: [{
        data: result.data.data.map(d => d.value),
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
      }]
    };
    
    new Chart(ctx, {
      type: 'pie',
      data: chartData
    });
  }
}
```

### ApexCharts Example - Price Volatility Candlestick

```javascript
async function loadPriceVolatility(productId) {
  const response = await fetch(
    `/api/market-analysis/charts/price-volatility?ProductId=${productId}&groupBy=day`
  );
  const result = await response.json();
  
  if (result.success) {
    const series = [{
      data: result.data.data.map(d => ({
        x: new Date(d.date).getTime(),
        y: [d.open, d.high, d.low, d.close]
      }))
    }];
    
    const options = {
      chart: { type: 'candlestick' },
      xaxis: { type: 'datetime' }
    };
    
    new ApexCharts(document.querySelector("#chart"), { ...options, series }).render();
  }
}
```

---

## Error Handling

### Common Error Responses

**400 Bad Request - Invalid Filter**
```json
{
  "success": false,
  "data": null,
  "message": "Start date must be before end date",
  "errors": ["Start date must be before end date"],
  "traceId": "..."
}
```

**404 Not Found - No Data**
```json
{
  "success": false,
  "data": null,
  "message": "No data found for the specified filters",
  "traceId": "..."
}
```

**400 Bad Request - Invalid groupBy**
```json
{
  "success": false,
  "data": null,
  "message": "Invalid groupBy parameter. Valid values: day, week, month",
  "traceId": "..."
}
```

---

## Performance Considerations

1. **Date Range Limits**: Queries with date ranges > 1 year may be slow. Use appropriate date ranges.

2. **Caching**: 
   - Cache dashboard summary data for 1-5 minutes
   - Cache filter options for 5-15 minutes
   - Cache chart data based on query parameters

3. **Pagination**: Top products endpoints support `topN` parameter to limit results.

4. **Real-Time Endpoint**: Poll frequency:
   - High priority: Every 5-10 seconds
   - Standard: Every 30-60 seconds
   - Background: Every 2-5 minutes

5. **Group By Selection**:
   - Use "day" for periods < 3 months
   - Use "week" for periods 3-12 months
   - Use "month" for periods > 1 year

---

## Summary for AI/LLM Understanding

This analysis and charts system provides:

1. **11 Specialized Chart Endpoints**: Each optimized for specific visualization types
2. **Comprehensive Market Analysis**: Volume, price, supply/demand, trends, forecasts
3. **Dashboard System**: Real-time KPIs, overview, breakdowns, supply chain analytics
4. **Advanced Filtering**: By governorate, product, category, date range, price range
5. **Price Forecasting**: Linear regression-based predictions with confidence levels
6. **Supply Chain Analytics**: Production to sales tracking with efficiency metrics
7. **Real-Time Monitoring**: Live dashboard data for active monitoring
8. **Data Backfill**: Tools to populate analysis tables from existing transaction data

**Key Features:**
- All endpoints return standardized `ApiResponse<T>` format
- Chart data is pre-formatted for popular charting libraries
- Filter validation before querying
- Period-over-period comparisons with trend indicators
- Support for multiple grouping options (day/week/month)
- Comprehensive error handling and validation

---

**Document Version:** 1.0  
**Last Updated:** November 15, 2025  
**System:** SouqAlHal Market Analysis & Charts System
