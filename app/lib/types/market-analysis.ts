// Market Analysis Types

export interface MarketAnalysisRequest {
  Governorate?: number | null;
  ProductId?: number | null;
  ProductName?: string | null;
  StartDate?: string | null;
  EndDate?: string | null;
  AnalysisType?: string | null;
}

export interface MarketAnalysisResponse {
  governorateId?: number | null;
  productName: string;
  productId: number;
  totalVolume: number;
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  transactionCount: number;
  marketValue: number;
  analysisDate: string;
}

export interface SupplyDemandAnalysis {
  productName: string;
  governorateId?: number | null;
  totalSupply: number;
  totalDemand: number;
  supplyDemandRatio: number;
  marketStatus: 'Oversupply' | 'High Demand' | 'Balanced';
}

export interface ComprehensiveAnalysisData {
  volumeAnalysis: MarketAnalysisResponse[];
  priceAnalysis: MarketAnalysisResponse[];
  supplyDemandAnalysis: SupplyDemandAnalysis[];
  generatedAt: string;
}

export interface DailyTrend {
  date: string;
  averagePrice: number;
  totalVolume: number;
  transactionCount: number;
}

export interface TrendSummary {
  averagePriceChange: number;
  volumeChange: number;
  priceTrend: 'Increasing' | 'Decreasing' | 'Stable';
  volumeTrend: 'Increasing' | 'Decreasing' | 'Stable';
}

export interface MarketTrendsResponse {
  productName: string;
  governorateId?: number | null;
  startDate: string;
  endDate: string;
  dailyTrends: DailyTrend[];
  summary: TrendSummary;
}

export interface TopProduct {
  productId: number;
  productName: string;
  totalVolume: number;
  totalValue: number;
  transactionCount: number;
}

export interface PriceForecast {
  productId: number;
  productName: string;
  governorateId?: number | null;
  currentPrice: number;
  forecastedPrice: number;
  changePercentage: number;
  trend: 'Increasing' | 'Decreasing' | 'Stable';
  forecastDate: string;
  confidenceLevel: number;
}

// Chart Data Types
export interface TimeSeriesDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface PriceTrendsChartData {
  averagePrice: TimeSeriesDataPoint[];
  minPrice: TimeSeriesDataPoint[];
  maxPrice: TimeSeriesDataPoint[];
  productName?: string | null;
  governorate?: number | null;
}

export interface CategoryValuePair {
  category: string;
  value: number;
  label?: string;
  color?: string;
}

export interface VolumeByGovernorateChartData {
  data: CategoryValuePair[];
  totalVolume: number;
  productName?: string | null;
}

export interface TransactionTypeDistributionChartData {
  data: CategoryValuePair[];
  totalTransactions: number;
  governorate?: number | null;
}

export interface ProductRevenueData {
  productId: number;
  productName: string;
  revenue: number;
  volume: number;
  transactionCount: number;
}

export interface TopProductsChartData {
  products: ProductRevenueData[];
  totalRevenue: number;
  governorate?: number | null;
}

export interface GovernoratePrice {
  governorate: number | null;
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
}

export interface PriceComparisonChartData {
  productName: string;
  prices: GovernoratePrice[];
  date: string;
}

export interface HeatmapDataPoint {
  date: string;
  value: number;
  intensity?: 'low' | 'medium' | 'high';
}

export interface SalesHeatmapChartData {
  data: HeatmapDataPoint[];
  year: number;
  minValue: number;
  maxValue: number;
  productName?: string | null;
  governorate?: number | null;
}

export interface SupplyDemandTrendsChartData {
  supply: TimeSeriesDataPoint[];
  demand: TimeSeriesDataPoint[];
  productName: string;
  governorate?: number | null;
}

export interface MarketShareItem {
  productId: number;
  productName: string;
  value: number;
  percentage: number;
  category?: string | null;
}

export interface MarketShareChartData {
  items: MarketShareItem[];
  totalValue: number;
  governorate?: number | null;
}

export interface SparklineData {
  values: number[];
  dates: string[];
  currentValue: number;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
}

export interface PriceVolatilityDataPoint {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  averagePrice: number;
  transactionCount: number;
}

export interface PriceVolatilityChartData {
  data: PriceVolatilityDataPoint[];
  productName: string;
  governorate?: number | null;
  overallVolatility: number;
}

export interface KpiCard {
  title: string;
  value: number;
  unit: string;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
  comparisonPeriod?: string | null;
}

export interface DashboardSummaryData {
  totalRevenue: KpiCard;
  totalVolume: KpiCard;
  totalTransactions: KpiCard;
  averagePrice: KpiCard;
  activeProducts: KpiCard;
  topGovernorate: KpiCard;
  revenueSparkline: TimeSeriesDataPoint[];
  topProducts: CategoryValuePair[];
}

// Filter Types
export interface AvailableFiltersResponse {
  governorates: (number | null)[];
  products: ProductFilterItem[];
  categories: string[];
  transactionTypes: string[];
  availableDateRange: DateRange;
  priceRange: PriceRange;
  volumeRange: VolumeRange;
}

export interface ProductFilterItem {
  productId: number;
  nameAr: string;
  nameEn: string;
  category: string;
}

export interface DateRange {
  minDate: string;
  maxDate: string;
}

export interface PriceRange {
  minPrice: number;
  maxPrice: number;
}

export interface VolumeRange {
  minVolume: number;
  maxVolume: number;
}

export interface ChartFilterRequest {
  startDate?: string | null;
  endDate?: string | null;
  governorate?: number | null;
  productId?: number | null;
  governorates?: (number | null)[] | null;
  productIds?: number[] | null;
  transactionType?: string | null;
  category?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  minQuantity?: number | null;
  maxQuantity?: number | null;
}
