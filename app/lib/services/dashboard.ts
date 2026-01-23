import { http } from '../utils/http';
import { getApiBaseUrl } from '../utils/config';

export interface DashboardAutoFillResponse {
  success: boolean;
  data: {
    overview: {
      totalUsers: number;
      totalFarms: number;
      activeListings: number;
      openAuctions: number;
      openTenders: number;
      totalInventory: number;
      newUsersToday: number;
      activeUsers30Days: number;
    };
    salesMetrics: {
      today: { revenue: number; transactions: number };
      yesterday: { revenue: number; transactions: number };
      revenueChange: number;
      transactionsChange: number;
    };
    marketAnalysis: any;
    topProducts: Array<{
      productId: number;
      nameAr: string;
      nameEn: string;
      totalVolume: number;
      totalRevenue: number;
      avgPrice: number;
      transactions: number;
    }>;
    transactionsByType: Array<{
      type: string;
      count: number;
      value: number;
    }>;
    topGovernorates: Array<{
      governorateId: number;
      governorate: string;
      totalVolume: number;
      totalValue: number;
      transactions: number;
    }>;
    recentActivity: {
      auctions: any[];
      tenders: any[];
      listings: any[];
    };
    inventory: {
      total: number;
      lowStockProducts: any[];
    };
    priceTrends: Array<{
      date: string;
      avgPrice: number;
    }>;
    period: {
      startDate: string;
      endDate: string;
      days: number;
    };
  };
  message: string;
}

export interface RealTimeDataResponse {
  success: boolean;
  data: {
    timestamp: string;
    recentTransactions: any[];
    activeBids: any[];
    todayStats: {
      newUsers: number;
      newListings: number;
      newAuctions: number;
      newTenders: number;
      newOrders: number;
      totalBids: number;
      totalOffers: number;
    };
    openNow: {
      auctions: number;
      tenders: number;
      listings: number;
    };
    systemHealth: {
      totalUsers: number;
      activeUsersToday: number;
      totalProducts: number;
      totalFarms: number;
      activeFarms: number;
      pendingPayments: number;
    };
  };
  message: string;
}

export interface UserSummaryResponse {
  period: { from: string; to: string };
  auctions: {
    openAuctions: number;
    closedAuctions: number;
    totalBidsOnAuctions: number;
    winningSum: number;
  };
  tenders: {
    openTenders: number;
    closedTenders: number;
    offersReceived: number;
    awardedCount: number;
    awardedValue: number;
  };
  directSale: {
    listings: {
      listingsCreated: number;
      activeListings: number;
      archivedListings: number;
    };
    seller: {
      soldOrdersCount: number;
      soldValue: number;
    };
    buyer: {
      boughtOrdersCount: number;
      boughtValue: number;
    };
  };
}

/**
 * Get auto-fill dashboard data (all essential data in one request)
 */
export async function getDashboardAutoFill(
  governorate?: string,
  days: number = 30
): Promise<DashboardAutoFillResponse['data']> {
  const params = new URLSearchParams();
  if (governorate) params.append('governorate', governorate);
  params.append('days', days.toString());

  const response = await http.get<DashboardAutoFillResponse>(
    `/api/gov/dashboard/auto-fill?${params.toString()}`
  );
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get real-time dashboard data
 */
export async function getRealTimeData(): Promise<RealTimeDataResponse['data']> {
  const response = await http.get<RealTimeDataResponse>('/api/gov/dashboard/real-time');
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get user summary dashboard data
 */
export async function getUserSummary(
  userId: number,
  from?: Date,
  to?: Date
): Promise<UserSummaryResponse> {
  const params = new URLSearchParams();
  params.append('userId', userId.toString());
  if (from) params.append('from', from.toISOString());
  if (to) params.append('to', to.toISOString());

  const response = await http.get<UserSummaryResponse>(
    `/api/gov/dashboard/user/summary?${params.toString()}`
  );
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get KPIs for a specific date
 */
export async function getKPIs(date?: Date) {
  const params = new URLSearchParams();
  if (date) params.append('date', date.toISOString());

  const response = await http.get(`/api/gov/dashboard/kpis?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get market overview
 */
export async function getMarketOverview(governorate?: string) {
  const params = new URLSearchParams();
  if (governorate) params.append('governorate', governorate);

  const response = await http.get(`/api/gov/dashboard/overview?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}

/**
 * Get analytics breakdown
 */
export async function getAnalyticsBreakdown(
  groupBy: 'product' | 'governorate' | 'category' | 'type',
  options?: {
    governorate?: string;
    days?: number;
    topN?: number;
  }
) {
  const params = new URLSearchParams();
  params.append('groupBy', groupBy);
  if (options?.governorate) params.append('governorate', options.governorate);
  if (options?.days) params.append('days', options.days.toString());
  if (options?.topN) params.append('topN', options.topN.toString());

  const response = await http.get(`/api/gov/dashboard/analytics/breakdown?${params.toString()}`);
  return (response as any)?.data?.data || (response as any)?.data || response;
}
