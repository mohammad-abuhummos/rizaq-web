import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { getMyProfile } from '~/lib/services/auth';
import { listAuctionsCreatedByUser } from '~/lib/services/auction';
import { listTendersCreatedByUser } from '~/lib/services/tender';
import { listDirectListings, listBuyerOrders, listSellerOrders } from '~/lib/services/direct';
import type { ProfileMe } from '~/lib/types/profile';

type TabId = 'tenders' | 'auctions' | 'listings' | 'buyerOrders' | 'sellerOrders';

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'tenders', label: 'مناقصاتي', icon: 'document' },
  { id: 'auctions', label: 'مزاداتي', icon: 'hammer' },
  { id: 'listings', label: 'منتجاتي', icon: 'tag' },
  { id: 'buyerOrders', label: 'طلباتي', icon: 'cart' },
  { id: 'sellerOrders', label: 'طلبات زبائني', icon: 'people' },
];

function formatDateShort(value?: string) {
  if (!value) return 'غير معروف';
  try {
    const d = new Date(value);
    return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return String(value);
  }
}

export default function MyActivityPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('tenders');
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [tenders, setTenders] = useState<any[]>([]);
  const [auctions, setAuctions] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [buyerOrders, setBuyerOrders] = useState<any[]>([]);
  const [sellerOrders, setSellerOrders] = useState<any[]>([]);
  const [showInfo, setShowInfo] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      let uid = userId;
      if (!uid) {
        const me = await getMyProfile();
        uid = Number((me as any)?.userId);
        setUserId(uid || null);
      }
      if (!uid) throw new Error('تعذر تحديد المستخدم');

      const [tRes, aRes, lRes, bOrdersRes, sOrdersRes] = await Promise.all([
        listTendersCreatedByUser(uid).catch(() => ({ data: [] } as any)),
        listAuctionsCreatedByUser(uid).catch(() => ({ data: [] } as any)),
        listDirectListings().catch(() => ({ data: [] } as any)),
        listBuyerOrders(uid).catch(() => ({ data: [] } as any)),
        listSellerOrders(uid).catch(() => ({ data: [] } as any)),
      ]);

      const t = (tRes as any)?.data ?? tRes;
      const a = (aRes as any)?.data ?? aRes;
      const lRaw = (lRes as any)?.data ?? lRes;
      setTenders(Array.isArray(t) ? t : []);
      setAuctions(Array.isArray(a) ? a : []);
      const l = (Array.isArray(lRaw) ? lRaw : []).filter((x: any) => String(x?.sellerUserId || '') === String(uid));
      setListings(l);
      const b = (bOrdersRes as any)?.data ?? bOrdersRes;
      const s = (sOrdersRes as any)?.data ?? sOrdersRes;
      setBuyerOrders(Array.isArray(b) ? b : []);
      setSellerOrders(Array.isArray(s) ? s : []);
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل بيانات نشاطاتي');
      setTenders([]);
      setAuctions([]);
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isAuthenticated) {
      load();
    } else {
      navigate('/login');
    }
  }, [isAuthenticated, load, navigate]);

  const getTabIcon = (icon: string, isActive: boolean) => {
    const color = isActive ? 'text-emerald-600' : 'text-gray-500';
    switch (icon) {
      case 'document':
        return (
          <svg className={`w-5 h-5 ${color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'hammer':
        return (
          <svg className={`w-5 h-5 ${color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        );
      case 'tag':
        return (
          <svg className={`w-5 h-5 ${color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
        );
      case 'cart':
        return (
          <svg className={`w-5 h-5 ${color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        );
      case 'people':
        return (
          <svg className={`w-5 h-5 ${color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const renderEmptyState = (icon: string, title: string, subtitle: string) => (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-4">
        {getTabIcon(icon, true)}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
        {title}
      </h3>
      <p className="text-sm text-gray-500 text-center max-w-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>
        {subtitle}
      </p>
    </div>
  );

  const renderTenders = () => {
    if (tenders.length === 0) {
      return renderEmptyState('document', 'لا توجد مناقصات', 'ابدأ بإنشاء مناقصة جديدة من صفحة المناقصات');
    }
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tenders.map((t: any) => (
          <Link
            key={String(t.tenderId)}
            to={`/tenders/${t.tenderId}`}
            className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                {getTabIcon('document', true)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {t.title || t.cropName || 'مناقصة'}
                </h4>
                <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  الحالة: {t.status || 'غير معروف'}
                </p>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-emerald-700 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {(t.quantity || 0).toLocaleString()} {t.unit || ''}
              </span>
              <span className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                إغلاق: {formatDateShort(t.endTime)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  const renderAuctions = () => {
    if (auctions.length === 0) {
      return renderEmptyState('hammer', 'لا توجد مزادات', 'قم بإنشاء مزاد من صفحة المزادات');
    }
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {auctions.map((a: any) => (
          <div
            key={String(a.auctionId)}
            className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300"
          >
            <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${a.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {a.status || 'غير معروف'}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                  #{a.cropId}
                </span>
              </div>
              <h4 className="font-bold text-gray-900 text-right truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {a.auctionTitle || 'مزاد'}
              </h4>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-gray-500 mb-0.5" style={{ fontFamily: 'Cairo, sans-serif' }}>تاريخ الإغلاق</p>
                  <p className="text-sm text-gray-700 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {formatDateShort(a.endTime)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-0.5" style={{ fontFamily: 'Cairo, sans-serif' }}>سعر الافتتاح</p>
                  <p className="text-lg font-bold text-emerald-700" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {Number(a.startingPrice || 0).toLocaleString()} <span className="text-xs text-emerald-600">ل.س</span>
                  </p>
                </div>
              </div>
              {a.auctionDescription && (
                <p className="text-sm text-gray-600 text-right mb-4 line-clamp-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {a.auctionDescription}
                </p>
              )}
              <div className="flex gap-3">
                <Link
                  to={`/auctions/${a.auctionId}/edit`}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-50 rounded-xl border border-amber-100 text-amber-700 font-bold hover:bg-amber-100 transition-colors"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  تعديل
                </Link>
                <Link
                  to={`/auctions/${a.auctionId}`}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 rounded-xl text-white font-bold hover:bg-emerald-700 transition-colors shadow-sm"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  تفاصيل
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderListings = () => {
    if (listings.length === 0) {
      return renderEmptyState('tag', 'لا توجد منتجات', 'أنشئ عرض بيع مباشر من صفحة البيع المباشر');
    }
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {listings.map((l: any) => (
          <Link
            key={String(l.listingId)}
            to={`/direct-selling/${l.listingId}`}
            className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                {getTabIcon('tag', true)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {l.title || l.cropName || 'منتج'}
                </h4>
                <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  الكمية: {(l.availableQty || 0).toLocaleString()} {l.unit || ''}
                </p>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-emerald-700 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                السعر: {(l.unitPrice || 0).toLocaleString()} ل.س
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${l.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {l.status || ''}
              </span>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  const renderOrders = (orders: any[], type: 'buyer' | 'seller') => {
    const icon = type === 'buyer' ? 'cart' : 'people';
    const title = type === 'buyer' ? 'لا توجد طلبات' : 'لا توجد طلبات زبائن';
    const subtitle = type === 'buyer' ? 'ستظهر هنا الطلبات التي قمت بها كمشتري' : 'ستظهر هنا الطلبات التي تستلمها كبائع';
    
    if (orders.length === 0) {
      return renderEmptyState(icon, title, subtitle);
    }
    
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {orders.map((o: any) => (
          <Link
            key={String(o.orderId)}
            to={`/direct-selling/orders/${o.orderId}`}
            className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                {getTabIcon(icon, true)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  طلب #{o.orderId}
                </h4>
                <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  الحالة: {o.status || 'غير معروف'} • الدفع: {o.paymentMethod || 'غير محدد'}
                </p>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-emerald-700 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                الإجمالي: {(o.total ?? o.subtotal ?? 0).toLocaleString()} ل.س
              </span>
              <span className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {formatDateShort(o.createdAt)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      <div className="w-full max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/account"
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
            نشاطاتي
          </h1>
          <button
            onClick={() => setShowInfo(true)}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2 scrollbar-hide">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-emerald-700 shadow-sm border border-gray-200'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                {getTabIcon(tab.icon, isActive)}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
            <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري التحميل...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 rounded-2xl border border-red-200">
            <p className="text-red-700 mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            <button
              onClick={load}
              className="px-4 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'tenders' && renderTenders()}
            {activeTab === 'auctions' && renderAuctions()}
            {activeTab === 'listings' && renderListings()}
            {activeTab === 'buyerOrders' && renderOrders(buyerOrders, 'buyer')}
            {activeTab === 'sellerOrders' && renderOrders(sellerOrders, 'seller')}
          </>
        )}
      </div>

      {/* Info Modal */}
      {showInfo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                ما الذي ستجده هنا؟
              </h3>
              <button
                onClick={() => setShowInfo(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-3 mb-6">
              <InfoLine icon="document" title="مناقصاتي" desc="المناقصات التي أنشأتها أنت. ليست المناقصات المنضم إليها." />
              <InfoLine icon="hammer" title="مزاداتي" desc="المزادات التي أنشأتها أنت. ليست المزادات المنضم إليها." />
              <InfoLine icon="tag" title="منتجاتي (البيع المباشر)" desc="عروض البيع المباشر التي تبيعها أنت." />
              <InfoLine icon="cart" title="طلباتي" desc="الطلبات التي قمت بها كمشتري." />
              <InfoLine icon="people" title="طلبات زبائني" desc="الطلبات التي تستلمها كبائع." />
            </div>
            <button
              onClick={() => setShowInfo(false)}
              className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              حسناً فهمت
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoLine({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  const getIcon = () => {
    switch (icon) {
      case 'document':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />;
      case 'hammer':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />;
      case 'tag':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />;
      case 'cart':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />;
      case 'people':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
        <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {getIcon()}
        </svg>
      </div>
      <div className="flex-1 text-right">
        <h4 className="text-sm font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>{title}</h4>
        <p className="text-xs text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>{desc}</p>
      </div>
    </div>
  );
}



