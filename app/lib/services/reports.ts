import { http } from '../utils/http';

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  productId?: number;
  governorate?: string;
  category?: string;
  userId?: number;
  topN?: number;
}

/**
 * Get comprehensive sales report
 */
export async function getSalesReport(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.productId) params.append('productId', filters.productId.toString());
  if (filters.governorate) params.append('governorate', filters.governorate);
  if (filters.category) params.append('category', filters.category);

  const response = await http.get(`/api/reports/sales?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get sales report by product
 */
export async function getSalesByProduct(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.governorate) params.append('governorate', filters.governorate);

  const response = await http.get(`/api/reports/sales/by-product?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get sales report by category
 */
export async function getSalesByCategory(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);

  const response = await http.get(`/api/reports/sales/by-category?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get user activity report
 */
export async function getUserActivityReport(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);

  const response = await http.get(`/api/reports/users/activity?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get product performance report
 */
export async function getProductPerformanceReport(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.topN) params.append('topN', filters.topN.toString());

  const response = await http.get(`/api/reports/products/performance?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get auction activity report
 */
export async function getAuctionActivityReport(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);

  const response = await http.get(`/api/reports/auctions/activity?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get tender activity report
 */
export async function getTenderActivityReport(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);

  const response = await http.get(`/api/reports/tenders/activity?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get financial revenue report
 */
export async function getRevenueReport(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);

  const response = await http.get(`/api/reports/financial/revenue?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get transport activity report
 */
export async function getTransportActivityReport(filters: ReportFilters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);

  const response = await http.get(`/api/reports/transport/activity?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}
