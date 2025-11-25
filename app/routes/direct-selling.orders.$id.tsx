import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { getDirectOrder } from '~/lib/services/direct';
import { getUserById } from '~/lib/services/users';
import type { DirectOrder } from '~/lib/types/direct';
import type { ProfileMe } from '~/lib/types/profile';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState<DirectOrder | null>(null);
  const [buyer, setBuyer] = useState<ProfileMe | null>(null);
  const [seller, setSeller] = useState<ProfileMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const load = useCallback(async () => {
    if (!id) {
      setError('معرّف الطلب غير صالح');
      setLoading(false);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const res = await getDirectOrder(Number(id));
      const data = (res as any)?.data ?? res;
      setOrder(data as DirectOrder);
      
      // Fetch buyer/seller in parallel
      const promises: Array<Promise<any>> = [];
      if (data?.buyerUserId) promises.push(getUserById(Number(data.buyerUserId)).catch(() => null));
      if (data?.sellerUserId) promises.push(getUserById(Number(data.sellerUserId)).catch(() => null));
      const results = await Promise.all(promises);
      if (data?.buyerUserId) setBuyer(results[0]?.data ?? results[0]);
      if (data?.sellerUserId) setSeller((results.length === 2 ? results[1] : results[0])?.data ?? (results.length === 2 ? results[1] : results[0]));
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل تفاصيل الطلب');
      setOrder(null);
      setBuyer(null);
      setSeller(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (isAuthenticated) {
      load();
    } else {
      navigate('/login');
    }
  }, [isAuthenticated, load, navigate]);

  const statusBadge = useMemo(() => {
    const key = String(order?.status || '').toLowerCase();
    const map: Record<string, { label: string; bg: string; text: string }> = {
      created: { label: 'تم الإنشاء', bg: 'bg-blue-100', text: 'text-blue-700' },
      pending: { label: 'قيد المراجعة', bg: 'bg-amber-100', text: 'text-amber-700' },
      processing: { label: 'قيد التنفيذ', bg: 'bg-blue-100', text: 'text-blue-700' },
      completed: { label: 'مكتمل', bg: 'bg-emerald-100', text: 'text-emerald-700' },
      delivered: { label: 'تم التسليم', bg: 'bg-emerald-100', text: 'text-emerald-700' },
      cancelled: { label: 'ملغى', bg: 'bg-red-100', text: 'text-red-600' },
      rejected: { label: 'مرفوض', bg: 'bg-red-100', text: 'text-red-600' },
      default: { label: 'غير محدد', bg: 'bg-gray-100', text: 'text-gray-600' },
    };
    return map[key] || map.default;
  }, [order?.status]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
          <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل الطلب...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 text-center mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
            {error || 'حدث خطأ'}
          </h2>
          <Link
            to="/direct-selling/orders"
            className="mt-4 px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            العودة للطلبات
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      <div className="w-full max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link
            to="/direct-selling/orders"
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <h1 className="flex-1 text-xl font-bold text-gray-900 text-center" style={{ fontFamily: 'Cairo, sans-serif' }}>
            تفاصيل الطلب #{order.orderId}
          </h1>
          <div className="w-10"></div>
        </div>

        {/* Status Badge */}
        <div className={`inline-block px-4 py-2 rounded-full mb-6 ${statusBadge.bg}`}>
          <span className={`text-sm font-bold ${statusBadge.text}`} style={{ fontFamily: 'Cairo, sans-serif' }}>
            {statusBadge.label}
          </span>
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
            ملخص الطلب
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {formatDateTime(order.createdAt)}
              </span>
              <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>أنشئ في</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {order.paymentMethod || 'غير محدد'}
              </span>
              <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>طريقة الدفع</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {order.qty || '-'}
              </span>
              <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>الكمية</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-lg font-bold text-emerald-700" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {((order as any).total ?? (order as any).subtotal ?? 0).toLocaleString()} ل.س
              </span>
              <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>الإجمالي</span>
            </div>
          </div>
        </div>

        {/* Parties Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
            الأطراف
          </h3>
          <div className="space-y-4">
            {/* Buyer */}
            <div className="p-4 bg-gray-50 rounded-2xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {buyer?.fullName || order.buyerUserId}
                </span>
                <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>المشتري</span>
              </div>
              {buyer?.phone && (
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {buyer.phone}
                  </span>
                  <span className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>هاتف</span>
                </div>
              )}
            </div>

            {/* Seller */}
            <div className="p-4 bg-gray-50 rounded-2xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {seller?.fullName || order.sellerUserId}
                </span>
                <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>البائع</span>
              </div>
              {seller?.phone && (
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {seller.phone}
                  </span>
                  <span className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>هاتف</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Delivery Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
            التوصيل
          </h3>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
              {order.deliveryAddress || 'غير محدد'}
            </span>
            <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>العنوان</span>
          </div>
        </div>
      </div>
    </div>
  );
}



