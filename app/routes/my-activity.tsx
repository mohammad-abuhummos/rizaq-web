import type { Route } from "./+types/my-activity";
import { useState, useEffect } from "react";
import { PageLayout } from "../components/PageLayout";
import { getBidsByUser, listAuctionsCreatedByUser, listJoinedAuctionsByUser, listBidsByAuctionId } from "~/lib/services/auction";
import { getOffersByUser, listTendersCreatedByUser, listJoinedTendersByUser } from "~/lib/services/tender";
import { getAuthUser } from "~/lib/storage/auth-storage";
import { BidCard } from "~/components/my-activity/BidCard";
import { OfferCard } from "~/components/my-activity/OfferCard";
import { AuctionCard } from "~/components/home/AuctionCard";
import { TenderCard } from "~/components/home/TenderCard";
import type { AuctionBid, BidWithAuctionDetailsDto } from "~/lib/types/auction";
import type { OfferWithTenderDetailsDto } from "~/lib/types/tender";
import type { OpenAuction } from "~/lib/types/auction";
import type { Tender } from "~/lib/types/tender";
import { Link } from "react-router";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "نشاطاتي - Rizaq" },
    {
      name: "description",
      content: "عرض مزاداتك، مناقصاتك، مزايداتك، عروضك، والمزادات والمناقصات التي انضممت إليها",
    },
  ];
}

type TabType = 'bids' | 'offers' | 'my-auctions' | 'my-tenders' | 'joined-auctions' | 'joined-tenders';

export default function MyActivity() {
  const [activeTab, setActiveTab] = useState<TabType>('bids');
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Data states
  const [bids, setBids] = useState<BidWithAuctionDetailsDto[]>([]);
  const [offers, setOffers] = useState<OfferWithTenderDetailsDto[]>([]);
  const [myAuctions, setMyAuctions] = useState<OpenAuction[]>([]);
  const [myTenders, setMyTenders] = useState<Tender[]>([]);
  const [joinedAuctions, setJoinedAuctions] = useState<OpenAuction[]>([]);
  const [joinedTenders, setJoinedTenders] = useState<Tender[]>([]);
  /** User's bids per joined auction: auctionId -> AuctionBid[] */
  const [joinedAuctionBids, setJoinedAuctionBids] = useState<Record<number, AuctionBid[]>>({});

  // Error states
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const auth = await getAuthUser<{ userId?: number; id?: number }>();
        const user = auth?.userId ?? auth?.id;
        if (user) {
          setUserId(Number(user));
        } else {
          setError('يجب تسجيل الدخول لعرض نشاطاتك');
          setLoading(false);
        }
      } catch (err) {
        setError('فشل تحميل بيانات المستخدم');
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (!userId) return;

    const loadData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Load all data in parallel (including joined auctions/tenders)
        const [
          bidsRes,
          offersRes,
          auctionsRes,
          tendersRes,
          joinedAuctionsRes,
          joinedTendersRes,
        ] = await Promise.all([
          getBidsByUser(userId).catch(() => ({ data: [] })),
          getOffersByUser(userId).catch(() => ({ data: [] })),
          listAuctionsCreatedByUser(userId).catch(() => ({ data: [] })),
          listTendersCreatedByUser(userId).catch(() => ({ data: [] })),
          listJoinedAuctionsByUser(userId).catch(() => ({ data: [] })),
          listJoinedTendersByUser(userId).catch(() => ({ data: [] })),
        ]);

        // Handle { success, data } response structure
        const unwrap = (r: any) => (r?.data !== undefined ? r.data : Array.isArray(r) ? r : []);

        const bidsData = unwrap(bidsRes);
        const offersData = unwrap(offersRes);
        const auctionsData = unwrap(auctionsRes);
        const tendersData = unwrap(tendersRes);
        const joinedAuctionsData = unwrap(joinedAuctionsRes);
        const joinedTendersData = unwrap(joinedTendersRes);

        setBids(Array.isArray(bidsData) ? bidsData : []);
        setOffers(Array.isArray(offersData) ? offersData : []);
        setMyAuctions(Array.isArray(auctionsData) ? auctionsData : []);
        setMyTenders(Array.isArray(tendersData) ? tendersData : []);
        setJoinedAuctions(Array.isArray(joinedAuctionsData) ? joinedAuctionsData : []);
        setJoinedTenders(Array.isArray(joinedTendersData) ? joinedTendersData : []);

        // Fetch bids for each joined auction, then filter to current user's bids
        const joinedList = Array.isArray(joinedAuctionsData) ? joinedAuctionsData : [];
        if (joinedList.length > 0) {
          const unwrapBids = (r: any) => (r?.data !== undefined ? r.data : Array.isArray(r) ? r : []);
          const bidResponses = await Promise.all(
            joinedList.map((a) => listBidsByAuctionId(a.auctionId).catch(() => ({ data: [] })))
          );
          const bidMap: Record<number, AuctionBid[]> = {};
          joinedList.forEach((a, i) => {
            const raw = unwrapBids(bidResponses[i]);
            const all = Array.isArray(raw) ? raw : [];
            const mine = all.filter((b: AuctionBid) => Number(b.bidderUserId) === Number(userId));
            bidMap[a.auctionId] = mine;
          });
          setJoinedAuctionBids(bidMap);
        } else {
          setJoinedAuctionBids({});
        }
      } catch (err: any) {
        console.error('Error loading activity data:', err);
        setError(err?.message || 'فشل تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [userId]);

  const tabs: { id: TabType; label: string; count: number }[] = [
    { id: 'bids', label: 'مزايداتي', count: bids.length },
    { id: 'offers', label: 'عروضي', count: offers.length },
    { id: 'joined-auctions', label: 'مزادات انضممت إليها', count: joinedAuctions.length },
    { id: 'joined-tenders', label: 'مناقصات انضممت إليها', count: joinedTenders.length },
    { id: 'my-auctions', label: 'مزاداتي', count: myAuctions.length },
    { id: 'my-tenders', label: 'مناقصاتي', count: myTenders.length },
  ];

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-4">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">حدث خطأ</h3>
          <p className="text-gray-500 mb-6">{error}</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'bids':
        if (bids.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد مزايدات</h3>
              <p className="text-gray-500 mb-6">لم تقم بأي مزايدة حتى الآن</p>
              <Link
                to="/auctions"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                تصفح المزادات
              </Link>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bids.map((bid) => (
              <BidCard key={bid.bidId} bid={bid} />
            ))}
          </div>
        );

      case 'offers':
        if (offers.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد عروض</h3>
              <p className="text-gray-500 mb-6">لم تقم بتقديم أي عرض حتى الآن</p>
              <Link
                to="/tenders"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                تصفح المناقصات
              </Link>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map((offer) => (
              <OfferCard key={offer.offerId} offer={offer} />
            ))}
          </div>
        );

      case 'joined-auctions':
        if (joinedAuctions.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد مزادات انضممت إليها</h3>
              <p className="text-gray-500 mb-6">لم تنضم إلى أي مزاد بعد. انضم لمزاد وستظهر هنا</p>
              <Link
                to="/auctions"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                تصفح المزادات
              </Link>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {joinedAuctions.map((auction, index) => {
              const myBids = joinedAuctionBids[auction.auctionId] ?? [];
              const sortedBids = [...myBids].sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              );
              return (
                <div key={auction.auctionId} className="flex flex-col gap-3">
                  <AuctionCard auction={auction} index={index} />
                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-4" dir="rtl">
                    <h4 className="text-sm font-bold text-gray-700 mb-2">مزايداتك في هذا المزاد</h4>
                    {sortedBids.length === 0 ? (
                      <p className="text-gray-500 text-sm">لم تزايد بعد</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {sortedBids.map((bid) => (
                          <li
                            key={bid.bidId}
                            className="flex justify-between items-center text-sm"
                          >
                            <span className="font-bold text-emerald-600">
                              {bid.bidAmount.toLocaleString()} ل.س
                            </span>
                            <span className="text-gray-500 text-xs">
                              {new Date(bid.createdAt).toLocaleString('ar-EG', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        );

      case 'joined-tenders':
        if (joinedTenders.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد مناقصات انضممت إليها</h3>
              <p className="text-gray-500 mb-6">لم تنضم إلى أي مناقصة بعد. انضم لمناقصة وستظهر هنا</p>
              <Link
                to="/tenders"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                تصفح المناقصات
              </Link>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {joinedTenders.map((tender, index) => (
              <TenderCard key={tender.tenderId} tender={tender} index={index} />
            ))}
          </div>
        );

      case 'my-auctions':
        if (myAuctions.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد مزادات</h3>
              <p className="text-gray-500 mb-6">لم تقم بإنشاء أي مزاد حتى الآن</p>
              <Link
                to="/auctions/new"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                إنشاء مزاد جديد
              </Link>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myAuctions.map((auction, index) => (
              <AuctionCard key={auction.auctionId} auction={auction} index={index} />
            ))}
          </div>
        );

      case 'my-tenders':
        if (myTenders.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد مناقصات</h3>
              <p className="text-gray-500 mb-6">لم تقم بإنشاء أي مناقصة حتى الآن</p>
              <Link
                to="/tenders/new"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                إنشاء مناقصة جديدة
              </Link>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myTenders.map((tender, index) => (
              <TenderCard key={tender.tenderId} tender={tender} index={index} />
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <PageLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2" dir="rtl">نشاطاتي</h1>
          <p className="text-gray-600" dir="rtl">عرض جميع مزاداتك، مناقصاتك، مزايداتك، وعروضك</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2" dir="rtl">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 rounded-xl font-bold transition-all duration-200 flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div>{renderContent()}</div>
      </div>
    </PageLayout>
  );
}
