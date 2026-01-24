import type { Route } from "./+types/favorites";
import { useState, useEffect } from "react";
import { PageLayout } from "../components/PageLayout";
import { getUserFavorites, removeFromFavorites, type FavoriteResponse } from "~/lib/services/favorites";
import { getAuctionById } from "~/lib/services/auction";
import { getDirectListing } from "~/lib/services/direct";
import { getTender } from "~/lib/services/tender";
import { getAuthUser } from "~/lib/storage/auth-storage";
import { AuctionCard } from "~/components/home/AuctionCard";
import { DirectListingCard } from "~/components/home/DirectListingCard";
import { TenderCard } from "~/components/home/TenderCard";
import type { OpenAuction } from "~/lib/types/auction";
import type { DirectListing } from "~/lib/types/direct";
import type { Tender } from "~/lib/types/tender";
import { Link, useNavigate } from "react-router";
import { HeartIcon } from "@heroicons/react/24/solid";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "المفضلة - Rizaq" },
    {
      name: "description",
      content: "عرض جميع العناصر المفضلة لديك",
    },
  ];
}

type TabType = 'auction' | 'direct-selling' | 'tender';

interface FavoriteItem {
  favorite: FavoriteResponse;
  item: OpenAuction | DirectListing | Tender | null;
  loading: boolean;
}

export default function Favorites() {
  const [activeTab, setActiveTab] = useState<TabType>('auction');
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Data states - organized by type
  const [favoriteAuctions, setFavoriteAuctions] = useState<FavoriteItem[]>([]);
  const [favoriteListings, setFavoriteListings] = useState<FavoriteItem[]>([]);
  const [favoriteTenders, setFavoriteTenders] = useState<FavoriteItem[]>([]);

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
          setError('يجب تسجيل الدخول لعرض المفضلة');
          setLoading(false);
          // Redirect to login after a short delay
          setTimeout(() => {
            navigate(`/login?redirect=${encodeURIComponent('/favorites')}`);
          }, 2000);
        }
      } catch (err) {
        setError('فشل تحميل بيانات المستخدم');
        setLoading(false);
      }
    };
    loadUser();
  }, [navigate]);

  // Load favorites and their details
  useEffect(() => {
    if (!userId) return;

    const loadFavorites = async () => {
      setLoading(true);
      setError(null);

      try {
        // Load all favorite types in parallel
        const [auctionFavs, listingFavs, tenderFavs] = await Promise.all([
          getUserFavorites(userId, 'auction').catch(() => []),
          getUserFavorites(userId, 'direct-selling').catch(() => []),
          getUserFavorites(userId, 'tender').catch(() => []),
        ]);

        // Initialize favorite items with loading state
        const auctionItems: FavoriteItem[] = auctionFavs.map(fav => ({
          favorite: fav,
          item: null,
          loading: true,
        }));
        const listingItems: FavoriteItem[] = listingFavs.map(fav => ({
          favorite: fav,
          item: null,
          loading: true,
        }));
        const tenderItems: FavoriteItem[] = tenderFavs.map(fav => ({
          favorite: fav,
          item: null,
          loading: true,
        }));

        setFavoriteAuctions(auctionItems);
        setFavoriteListings(listingItems);
        setFavoriteTenders(tenderItems);

        // Load details for each favorite in parallel
        const loadAuctionDetails = async () => {
          const details = await Promise.allSettled(
            auctionFavs.map(fav => getAuctionById(fav.contextId))
          );
          return details.map((result, index) => {
            if (result.status === 'fulfilled') {
              const data = (result.value as any)?.data ?? result.value;
              return { ...auctionItems[index], item: data as OpenAuction, loading: false };
            }
            return { ...auctionItems[index], item: null, loading: false };
          });
        };

        const loadListingDetails = async () => {
          const details = await Promise.allSettled(
            listingFavs.map(fav => getDirectListing(fav.contextId))
          );
          return details.map((result, index) => {
            if (result.status === 'fulfilled') {
              const data = (result.value as any)?.data ?? result.value;
              return { ...listingItems[index], item: data as DirectListing, loading: false };
            }
            return { ...listingItems[index], item: null, loading: false };
          });
        };

        const loadTenderDetails = async () => {
          const details = await Promise.allSettled(
            tenderFavs.map(fav => getTender(fav.contextId))
          );
          return details.map((result, index) => {
            if (result.status === 'fulfilled') {
              const data = (result.value as any)?.data ?? result.value;
              return { ...tenderItems[index], item: data as Tender, loading: false };
            }
            return { ...tenderItems[index], item: null, loading: false };
          });
        };

        const [auctionDetails, listingDetails, tenderDetails] = await Promise.all([
          loadAuctionDetails(),
          loadListingDetails(),
          loadTenderDetails(),
        ]);

        setFavoriteAuctions(auctionDetails);
        setFavoriteListings(listingDetails);
        setFavoriteTenders(tenderDetails);
      } catch (err: any) {
        console.error('Error loading favorites:', err);
        setError(err?.message || 'فشل تحميل المفضلة');
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, [userId]);

  // Handle removing from favorites
  const handleRemoveFavorite = async (favorite: FavoriteResponse, type: TabType) => {
    if (!userId) return;

    try {
      await removeFromFavorites(userId, favorite.contextType, favorite.contextId);
      
      // Update state to remove the favorite
      if (type === 'auction') {
        setFavoriteAuctions(prev => prev.filter(item => item.favorite.favoriteId !== favorite.favoriteId));
      } else if (type === 'direct-selling') {
        setFavoriteListings(prev => prev.filter(item => item.favorite.favoriteId !== favorite.favoriteId));
      } else {
        setFavoriteTenders(prev => prev.filter(item => item.favorite.favoriteId !== favorite.favoriteId));
      }
    } catch (err: any) {
      console.error('Error removing favorite:', err);
      alert('فشل إزالة العنصر من المفضلة');
    }
  };

  const tabs: { id: TabType; label: string; count: number }[] = [
    { id: 'auction', label: 'المزادات', count: favoriteAuctions.length },
    { id: 'direct-selling', label: 'البيع المباشر', count: favoriteListings.length },
    { id: 'tender', label: 'المناقصات', count: favoriteTenders.length },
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
      case 'auction':
        if (favoriteAuctions.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <HeartIcon className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد مزادات مفضلة</h3>
              <p className="text-gray-500 mb-6">لم تقم بإضافة أي مزاد إلى المفضلة حتى الآن</p>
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
            {favoriteAuctions.map((favoriteItem, index) => {
              if (favoriteItem.loading) {
                return (
                  <div key={favoriteItem.favorite.favoriteId} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="h-32 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                );
              }
              if (!favoriteItem.item) {
                return (
                  <div key={favoriteItem.favorite.favoriteId} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="text-center py-4">
                      <p className="text-gray-500 text-sm">تم حذف هذا المزاد</p>
                      <button
                        onClick={() => handleRemoveFavorite(favoriteItem.favorite, 'auction')}
                        className="mt-2 text-red-600 text-sm hover:underline"
                      >
                        إزالة من المفضلة
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <div key={favoriteItem.favorite.favoriteId} className="relative">
                  <AuctionCard auction={favoriteItem.item as OpenAuction} index={index} />
                </div>
              );
            })}
          </div>
        );

      case 'direct-selling':
        if (favoriteListings.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <HeartIcon className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد منتجات مفضلة</h3>
              <p className="text-gray-500 mb-6">لم تقم بإضافة أي منتج إلى المفضلة حتى الآن</p>
              <Link
                to="/direct-selling"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
              >
                تصفح البيع المباشر
              </Link>
            </div>
          );
        }
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteListings.map((favoriteItem, index) => {
              if (favoriteItem.loading) {
                return (
                  <div key={favoriteItem.favorite.favoriteId} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="h-32 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                );
              }
              if (!favoriteItem.item) {
                return (
                  <div key={favoriteItem.favorite.favoriteId} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="text-center py-4">
                      <p className="text-gray-500 text-sm">تم حذف هذا المنتج</p>
                      <button
                        onClick={() => handleRemoveFavorite(favoriteItem.favorite, 'direct-selling')}
                        className="mt-2 text-red-600 text-sm hover:underline"
                      >
                        إزالة من المفضلة
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <div key={favoriteItem.favorite.favoriteId} className="relative">
                  <DirectListingCard listing={favoriteItem.item as DirectListing} index={index} />
                </div>
              );
            })}
          </div>
        );

      case 'tender':
        if (favoriteTenders.length === 0) {
          return (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                <HeartIcon className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد مناقصات مفضلة</h3>
              <p className="text-gray-500 mb-6">لم تقم بإضافة أي مناقصة إلى المفضلة حتى الآن</p>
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
            {favoriteTenders.map((favoriteItem, index) => {
              if (favoriteItem.loading) {
                return (
                  <div key={favoriteItem.favorite.favoriteId} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="h-32 bg-gray-200 rounded mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                );
              }
              if (!favoriteItem.item) {
                return (
                  <div key={favoriteItem.favorite.favoriteId} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="text-center py-4">
                      <p className="text-gray-500 text-sm">تم حذف هذه المناقصة</p>
                      <button
                        onClick={() => handleRemoveFavorite(favoriteItem.favorite, 'tender')}
                        className="mt-2 text-red-600 text-sm hover:underline"
                      >
                        إزالة من المفضلة
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <div key={favoriteItem.favorite.favoriteId} className="relative">
                  <TenderCard tender={favoriteItem.item as Tender} index={index} />
                </div>
              );
            })}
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
          <div className="flex items-center gap-3 mb-2">
            <HeartIcon className="w-8 h-8 text-red-500" />
            <h1 className="text-3xl font-bold text-gray-900" dir="rtl">المفضلة</h1>
          </div>
          <p className="text-gray-600" dir="rtl">عرض جميع العناصر التي أضفتها إلى المفضلة</p>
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
                    ? 'bg-red-600 text-white shadow-md'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <HeartIcon className={`w-5 h-5 ${activeTab === tab.id ? 'text-white' : 'text-red-500'}`} />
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
