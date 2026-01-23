import { http } from '../utils/http';
import type {
  MarketAnalysisRequest,
  MarketAnalysisResponse,
  ComprehensiveAnalysisData,
  MarketTrendsResponse,
  TopProduct,
  PriceForecast,
  PriceTrendsChartData,
  VolumeByGovernorateChartData,
  TransactionTypeDistributionChartData,
  TopProductsChartData,
  PriceComparisonChartData,
  SalesHeatmapChartData,
  SupplyDemandTrendsChartData,
  MarketShareChartData,
  SparklineData,
  PriceVolatilityChartData,
  DashboardSummaryData,
  AvailableFiltersResponse,
  ChartFilterRequest,
} from '../types/market-analysis';

// Market Analysis Endpoints

export async function getComprehensiveMarketAnalysis(
  params?: MarketAnalysisRequest
): Promise<ComprehensiveAnalysisData> {
  const queryParams = new URLSearchParams();
  if (params?.Governorate) queryParams.append('Governorate', params.Governorate.toString());
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.ProductName) queryParams.append('ProductName', params.ProductName);
  if (params?.StartDate) queryParams.append('StartDate', params.StartDate);
  if (params?.EndDate) queryParams.append('EndDate', params.EndDate);
  if (params?.AnalysisType) queryParams.append('AnalysisType', params.AnalysisType);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: ComprehensiveAnalysisData }>(
    `/api/market-analysis/comprehensive-analysis${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getVolumeAnalysis(
  params?: MarketAnalysisRequest
): Promise<MarketAnalysisResponse[]> {
  const queryParams = new URLSearchParams();
  if (params?.Governorate) queryParams.append('Governorate', params.Governorate.toString());
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.ProductName) queryParams.append('ProductName', params.ProductName);
  if (params?.StartDate) queryParams.append('StartDate', params.StartDate);
  if (params?.EndDate) queryParams.append('EndDate', params.EndDate);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: MarketAnalysisResponse[] }>(
    `/api/market-analysis/volume-analysis${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getPriceAnalysis(
  params?: MarketAnalysisRequest
): Promise<MarketAnalysisResponse[]> {
  const queryParams = new URLSearchParams();
  if (params?.Governorate) queryParams.append('Governorate', params.Governorate.toString());
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.ProductName) queryParams.append('ProductName', params.ProductName);
  if (params?.StartDate) queryParams.append('StartDate', params.StartDate);
  if (params?.EndDate) queryParams.append('EndDate', params.EndDate);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: MarketAnalysisResponse[] }>(
    `/api/market-analysis/price-analysis${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getSupplyDemandAnalysis(
  params?: MarketAnalysisRequest
): Promise<{ productName: string; governorateId?: number | null; totalSupply: number; totalDemand: number; supplyDemandRatio: number; marketStatus: string }[]> {
  const queryParams = new URLSearchParams();
  if (params?.Governorate) queryParams.append('Governorate', params.Governorate.toString());
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.ProductName) queryParams.append('ProductName', params.ProductName);
  if (params?.StartDate) queryParams.append('StartDate', params.StartDate);
  if (params?.EndDate) queryParams.append('EndDate', params.EndDate);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: any[] }>(
    `/api/market-analysis/supply-demand${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getMarketTrends(params?: {
  governorate?: number | null;
  ProductId?: number | null;
  days?: number;
}): Promise<MarketTrendsResponse> {
  const queryParams = new URLSearchParams();
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.days) queryParams.append('days', params.days.toString());

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: MarketTrendsResponse }>(
    `/api/market-analysis/market-trends${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getTopProducts(params?: {
  governorate?: number | null;
  topN?: number;
}): Promise<TopProduct[]> {
  const queryParams = new URLSearchParams();
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.topN) queryParams.append('topN', params.topN.toString());

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: TopProduct[] }>(
    `/api/market-analysis/top-products${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getPriceForecast(params: {
  ProductId: number;
  governorate?: number | null;
  forecastDays?: number;
}): Promise<PriceForecast[]> {
  const queryParams = new URLSearchParams();
  queryParams.append('ProductId', params.ProductId.toString());
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.forecastDays) queryParams.append('forecastDays', params.forecastDays.toString());

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: PriceForecast[] }>(
    `/api/market-analysis/price-forecast?${query}`
  );
  return response.data;
}

// Chart Endpoints

export async function getPriceTrendsChart(params?: {
  ProductId?: number | null;
  governorate?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  groupBy?: 'day' | 'week' | 'month';
}): Promise<PriceTrendsChartData> {
  const queryParams = new URLSearchParams();
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);
  if (params?.groupBy) queryParams.append('groupBy', params.groupBy);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: PriceTrendsChartData }>(
    `/api/market-analysis/charts/price-trends${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getVolumeByGovernorateChart(params?: {
  ProductId?: number | null;
  startDate?: string | null;
  endDate?: string | null;
}): Promise<VolumeByGovernorateChartData> {
  const queryParams = new URLSearchParams();
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: VolumeByGovernorateChartData }>(
    `/api/market-analysis/charts/volume-by-governorate${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getTransactionTypeDistributionChart(params?: {
  governorate?: number | null;
  startDate?: string | null;
  endDate?: string | null;
}): Promise<TransactionTypeDistributionChartData> {
  const queryParams = new URLSearchParams();
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: TransactionTypeDistributionChartData }>(
    `/api/market-analysis/charts/transaction-type-distribution${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getTopProductsByRevenueChart(params?: {
  governorate?: number | null;
  topN?: number;
  startDate?: string | null;
  endDate?: string | null;
}): Promise<TopProductsChartData> {
  const queryParams = new URLSearchParams();
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.topN) queryParams.append('topN', params.topN.toString());
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: TopProductsChartData }>(
    `/api/market-analysis/charts/top-products-by-revenue${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getPriceComparisonByGovernorateChart(params: {
  ProductId: number;
  date?: string | null;
}): Promise<PriceComparisonChartData> {
  const queryParams = new URLSearchParams();
  queryParams.append('ProductId', params.ProductId.toString());
  if (params?.date) queryParams.append('date', params.date);

  const response = await http.get<{ success: boolean; data: PriceComparisonChartData }>(
    `/api/market-analysis/charts/price-comparison-by-governorate?${queryParams.toString()}`
  );
  return response.data;
}

export async function getSalesHeatmapChart(params?: {
  ProductId?: number | null;
  governorate?: number | null;
  year?: number | null;
}): Promise<SalesHeatmapChartData> {
  const queryParams = new URLSearchParams();
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.year) queryParams.append('year', params.year.toString());

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: SalesHeatmapChartData }>(
    `/api/market-analysis/charts/sales-heatmap${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getSupplyDemandTrendsChart(params: {
  ProductId: number;
  governorate?: number | null;
  days?: number;
}): Promise<SupplyDemandTrendsChartData> {
  const queryParams = new URLSearchParams();
  queryParams.append('ProductId', params.ProductId.toString());
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.days) queryParams.append('days', params.days.toString());

  const response = await http.get<{ success: boolean; data: SupplyDemandTrendsChartData }>(
    `/api/market-analysis/charts/supply-demand-trends?${queryParams.toString()}`
  );
  return response.data;
}

export async function getMarketShareByProductChart(params?: {
  governorate?: number | null;
  startDate?: string | null;
  endDate?: string | null;
}): Promise<MarketShareChartData> {
  const queryParams = new URLSearchParams();
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: MarketShareChartData }>(
    `/api/market-analysis/charts/market-share-by-product${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getDailySalesSparkline(params?: {
  ProductId?: number | null;
  governorate?: number | null;
  days?: number;
}): Promise<SparklineData> {
  const queryParams = new URLSearchParams();
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.days) queryParams.append('days', params.days.toString());

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: SparklineData }>(
    `/api/market-analysis/charts/daily-sales-sparkline${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getPriceVolatilityChart(params: {
  ProductId: number;
  governorate?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  groupBy?: 'day' | 'week' | 'month';
}): Promise<PriceVolatilityChartData> {
  const queryParams = new URLSearchParams();
  queryParams.append('ProductId', params.ProductId.toString());
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);
  if (params?.groupBy) queryParams.append('groupBy', params.groupBy);

  const response = await http.get<{ success: boolean; data: PriceVolatilityChartData }>(
    `/api/market-analysis/charts/price-volatility?${queryParams.toString()}`
  );
  return response.data;
}

export async function getDashboardSummary(params?: {
  governorate?: number | null;
}): Promise<DashboardSummaryData> {
  const queryParams = new URLSearchParams();
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: DashboardSummaryData }>(
    `/api/market-analysis/charts/dashboard-summary${query ? `?${query}` : ''}`
  );
  return response.data;
}

// Filter Endpoints

export async function getAvailableFilters(): Promise<AvailableFiltersResponse> {
  const response = await http.get<{ success: boolean; data: AvailableFiltersResponse }>(
    '/api/market-analysis/filters/available'
  );
  return response.data;
}

export async function getGovernoratesWithData(): Promise<(number | null)[]> {
  const response = await http.get<{ success: boolean; data: (number | null)[] }>(
    '/api/market-analysis/filters/governorates'
  );
  return response.data;
}

export async function getProductsWithData(params?: {
  category?: string | null;
  governorate?: number | null;
}): Promise<{ productId: number; nameAr: string; nameEn: string; category: string }[]> {
  const queryParams = new URLSearchParams();
  if (params?.category) queryParams.append('category', params.category);
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: any[] }>(
    `/api/market-analysis/filters/products${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function getCategories(): Promise<string[]> {
  const response = await http.get<{ success: boolean; data: string[] }>(
    '/api/market-analysis/filters/categories'
  );
  return response.data;
}

export async function getAvailableDateRange(params?: {
  ProductId?: number | null;
  governorate?: number | null;
}): Promise<{ minDate: string; maxDate: string }> {
  const queryParams = new URLSearchParams();
  if (params?.ProductId) queryParams.append('ProductId', params.ProductId.toString());
  if (params?.governorate) queryParams.append('governorate', params.governorate.toString());

  const query = queryParams.toString();
  const response = await http.get<{ success: boolean; data: { minDate: string; maxDate: string } }>(
    `/api/market-analysis/filters/date-range${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function validateFilters(filters: ChartFilterRequest): Promise<{
  isValid: boolean;
  errors: string[];
  warnings: string[];
}> {
  const response = await http.post<{ success: boolean; data: { isValid: boolean; errors: string[]; warnings: string[] } }>(
    '/api/market-analysis/filters/validate',
    filters
  );
  return response.data;
}
