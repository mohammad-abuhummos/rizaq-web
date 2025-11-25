import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { listBuyerOrders } from '~/lib/services/direct';
import { getAuthUser } from '~/lib/storage/auth-storage';
import type { DirectOrder } from '~/lib/types/direct';

const STATUS_STYLES: Record<string, { label: string; bgClass: string; textClass: string }> = {
  pending: { label: 'قيد المراجعة', bgClass: 'bg-amber-100', textClass: 'text-amber-700' },
  processing: { label: 'قيد التنفيذ', bgClass: 'bg-blue-100', textClass: 'text-blue-700' },
  completed: { label: 'مكتمل', bgClass: 'bg-emerald-100', textClass: 'text-emerald-700' },
  delivered: { label: 'تم التسليم', bgClass: 'bg-emerald-100', textClass: 'text-emerald-700' },
  cancelled: { label: 'ملغى', bgClass: 'bg-red-100', textClass: 'text-red-600' },
  rejected: { label: 'مرفوض', bgClass: 'bg-red-100', textClass: 'text-red-600' },
  default: { label: 'غير محدد', bgClass: 'bg-gray-100', textClass: 'text-gray-600' },
};

const formatDateTime = (value?: string | null) => {
  if (!value) return 'غير متوفر';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'غير متوفر';
  try {
    return date.toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return date.toLocaleString();
  }
};

export default function MyOrdersPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<DirectOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const user = await getAuthUser<any>();
      const buyerId = user?.userId || user?.id;
      if (!buyerId) {
        throw new Error('تعذر تحديد هوية المستخدم.');
      }

      const res = await listBuyerOrders(buyerId);
      const data = (res as any)?.data ?? res;
      setOrders(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setOrders([]);
      setError(e?.message || 'فشل في تحميل طلباتك.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    } else {
      navigate('/login');
    }
  }, [isAuthenticated, fetchOrders, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-green-600 pb-20">
        <div className="w-full max-w-6xl mx-auto px-4 pt-8">
          <div className="flex items-center gap-4 mb-4">
            <Link
              to="/account"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <div className="flex-1 text-right">
              <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                طلباتي المباشرة
              </h1>
              <p className="text-emerald-100 text-sm mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                تابع حالة طلبات الشراء الخاصة بك بسهولة
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-6xl mx-auto px-4 -mt-12">
        {loading ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="flex flex-col items-center justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
              <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل طلباتك...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="p-4 bg-red-50 rounded-2xl border border-red-200 mb-4">
              <p className="text-sm text-red-700" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            </div>
            <button
              onClick={fetchOrders}
              className="px-4 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-700 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                لا توجد طلبات مباشرة حتى الآن
              </h3>
              <p className="text-sm text-gray-500 text-center mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
                ابدأ بالشراء من قسم البيع المباشر لعرض طلباتك هنا
              </p>
              <Link
                to="/direct-selling"
                className="px-6 py-3 bg-emerald-600 text-white rounded-2xl font-semibold hover:bg-emerald-700 transition-colors"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                تصفح المنتجات
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {orders.map((order) => {
              const statusKey = (order.status || '').toLowerCase();
              const statusStyle = STATUS_STYLES[statusKey] || STATUS_STYLES.default;

              return (
                <Link
                  key={order.orderId}
                  to={`/direct-selling/orders/${order.orderId}`}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusStyle.bgClass} ${statusStyle.textClass}`}>
                      {statusStyle.label}
                    </span>
                    <div className="text-right">
                      <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>رقم الطلب</p>
                      <p className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>#{order.orderId}</p>
                      <p className="text-xs text-gray-400 mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        أنشئ في {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <InfoRow
                      icon="tag"
                      label="رقم العرض"
                      value={`#${order.listingId}`}
                    />
                    <InfoRow
                      icon="cube"
                      label="الكمية"
                      value={String(order.qty)}
                    />
                    {order.deliveryAddress && (
                      <InfoRow
                        icon="location"
                        label="عنوان التوصيل"
                        value={order.deliveryAddress}
                      />
                    )}
                    {order.paymentMethod && (
                      <InfoRow
                        icon="card"
                        label="طريقة الدفع"
                        value={order.paymentMethod}
                      />
                    )}
                  </div>

                  <div className="mt-4 flex justify-end">
                    <span className="flex items-center gap-2 text-sm text-emerald-600 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      عرض التفاصيل
                      <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  const getIcon = () => {
    switch (icon) {
      case 'tag':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />;
      case 'cube':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />;
      case 'location':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />;
      case 'card':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-gray-900 font-semibold truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
        {value}
      </p>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>{label}</span>
        <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center">
          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {getIcon()}
          </svg>
        </div>
      </div>
    </div>
  );
}



