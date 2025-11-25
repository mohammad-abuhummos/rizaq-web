import { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { getDirectListing, createDirectOrder } from '~/lib/services/direct';
import { getAuthUser } from '~/lib/storage/auth-storage';
import type { DirectListing, CreateOrderDto } from '~/lib/types/direct';

const PAYMENT_METHODS = [
  { value: 'cash', label: 'الدفع نقداً عند الاستلام' },
  { value: 'bank_transfer', label: 'تحويل بنكي' },
  { value: 'card', label: 'بطاقة ائتمان' },
];

export default function BuyProductPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<DirectListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [buyerId, setBuyerId] = useState<number | null>(null);

  // Form fields
  const [qty, setQty] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!id) {
      setError('معرّف العرض غير صالح');
      setLoading(false);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      
      // Load listing
      const res = await getDirectListing(Number(id));
      const data = (res as any)?.data ?? res;
      setListing(data as DirectListing);
      
      // Set default quantity
      if (data?.minOrderQty) {
        setQty(data.minOrderQty);
      }
      
      // Get buyer ID
      const user = await getAuthUser<any>();
      setBuyerId(user?.userId || user?.id || null);
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل تفاصيل العرض');
      setListing(null);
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

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      const { [field]: _, ...rest } = prev;
      return rest;
    });
  };

  const validateFields = () => {
    const newErrors: Record<string, string> = {};

    if (!qty || qty < 1) {
      newErrors.qty = 'الكمية غير صالحة';
    }
    if (listing?.minOrderQty && qty < listing.minOrderQty) {
      newErrors.qty = `الحد الأدنى للطلب ${listing.minOrderQty} ${listing.unit || ''}`;
    }
    if (listing?.maxOrderQty && qty > listing.maxOrderQty) {
      newErrors.qty = `الحد الأقصى للطلب ${listing.maxOrderQty} ${listing.unit || ''}`;
    }
    if (listing?.availableQty && qty > listing.availableQty) {
      newErrors.qty = `الكمية المتاحة ${listing.availableQty} ${listing.unit || ''} فقط`;
    }
    if (!deliveryAddress.trim()) {
      newErrors.deliveryAddress = 'عنوان التوصيل مطلوب';
    }
    if (!paymentMethod) {
      newErrors.paymentMethod = 'طريقة الدفع مطلوبة';
    }

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!listing || !buyerId) {
      setError('بيانات غير مكتملة');
      return;
    }

    if (!validateFields()) return;

    const dto: CreateOrderDto = {
      listingId: listing.listingId,
      buyerUserId: buyerId,
      qty,
      deliveryAddress: deliveryAddress.trim(),
      paymentMethod,
    };

    setSubmitting(true);
    setError(null);
    try {
      await createDirectOrder(dto);
      navigate('/direct-selling/orders');
    } catch (e: any) {
      setError(e?.message || 'فشل إنشاء الطلب');
    } finally {
      setSubmitting(false);
    }
  };

  const subtotal = listing ? qty * listing.unitPrice : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
          <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل تفاصيل العرض...</p>
        </div>
      </div>
    );
  }

  if (error && !listing) {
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
            {error}
          </h2>
          <Link
            to="/direct-selling"
            className="mt-4 px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            العودة للمنتجات
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 pb-20">
        <div className="w-full max-w-4xl mx-auto px-4 pt-8">
          <div className="flex items-center gap-4 mb-4">
            <Link
              to={`/direct-selling/${id}`}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <div className="flex-1 text-right">
              <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                شراء المنتج
              </h1>
              <p className="text-blue-100 text-sm mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                أكمل بيانات الطلب لشراء هذا المنتج
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-4xl mx-auto px-4 -mt-12">
        <form onSubmit={handleSubmit}>
          {/* Error Message */}
          {error && (
            <div className="p-4 mb-6 bg-red-50 rounded-2xl border border-red-200">
              <p className="text-red-700" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            </div>
          )}

          {/* Product Info Card */}
          {listing && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
              <div className="flex items-start gap-4">
                {listing.productMainImage && (
                  <img
                    src={listing.productMainImage}
                    alt={listing.title || ''}
                    className="w-20 h-20 rounded-xl object-cover"
                  />
                )}
                <div className="flex-1 text-right">
                  <h3 className="font-bold text-gray-900 text-lg" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {listing.title || listing.cropName || 'منتج'}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    الكمية المتاحة: {listing.availableQty?.toLocaleString()} {listing.unit || ''}
                  </p>
                  <p className="text-emerald-700 font-bold mt-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {listing.unitPrice?.toLocaleString()} ل.س / {listing.unit || 'وحدة'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Quantity Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              الكمية
            </h3>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => { setQty(Math.max(listing?.minOrderQty || 1, qty - 1)); clearFieldError('qty'); }}
                className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-gray-700 font-bold text-xl hover:bg-gray-200 transition-colors"
              >
                -
              </button>
              <input
                type="number"
                value={qty}
                onChange={(e) => { setQty(Number(e.target.value)); clearFieldError('qty'); }}
                min={listing?.minOrderQty || 1}
                max={listing?.maxOrderQty || listing?.availableQty}
                className={`flex-1 p-4 rounded-xl border text-center font-bold text-lg ${fieldErrors.qty ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
              <button
                type="button"
                onClick={() => { setQty(Math.min(listing?.maxOrderQty || listing?.availableQty || 999, qty + 1)); clearFieldError('qty'); }}
                className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-gray-700 font-bold text-xl hover:bg-gray-200 transition-colors"
              >
                +
              </button>
            </div>
            {fieldErrors.qty && (
              <p className="text-red-600 text-sm mt-2 text-center" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.qty}</p>
            )}
            <p className="text-sm text-gray-500 text-center mt-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              الحد الأدنى: {listing?.minOrderQty || 1} {listing?.unit || ''} | الحد الأقصى: {listing?.maxOrderQty || listing?.availableQty || '-'} {listing?.unit || ''}
            </p>
          </div>

          {/* Delivery Address Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              عنوان التوصيل
            </h3>
            <textarea
              value={deliveryAddress}
              onChange={(e) => { setDeliveryAddress(e.target.value); clearFieldError('deliveryAddress'); }}
              placeholder="أدخل عنوان التوصيل بالتفصيل..."
              rows={3}
              className={`w-full p-4 rounded-xl border ${fieldErrors.deliveryAddress ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right resize-none`}
              style={{ fontFamily: 'Cairo, sans-serif' }}
            />
            {fieldErrors.deliveryAddress && (
              <p className="text-red-600 text-sm mt-2 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.deliveryAddress}</p>
            )}
          </div>

          {/* Payment Method Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              طريقة الدفع
            </h3>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.value}
                  className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === method.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.value}
                    checked={paymentMethod === method.value}
                    onChange={(e) => { setPaymentMethod(e.target.value); clearFieldError('paymentMethod'); }}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === method.value ? 'border-blue-500' : 'border-gray-300'
                  }`}>
                    {paymentMethod === method.value && (
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    )}
                  </div>
                  <span className="flex-1 text-right font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {method.label}
                  </span>
                </label>
              ))}
            </div>
            {fieldErrors.paymentMethod && (
              <p className="text-red-600 text-sm mt-2 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.paymentMethod}</p>
            )}
          </div>

          {/* Order Summary Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              ملخص الطلب
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-900 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {subtotal.toLocaleString()} ل.س
                </span>
                <span className="text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>المجموع الفرعي</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-900 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  يُحدد لاحقاً
                </span>
                <span className="text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>رسوم التوصيل</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xl font-bold text-emerald-700" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {subtotal.toLocaleString()} ل.س
                </span>
                <span className="text-gray-900 font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>الإجمالي</span>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
              submitting
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-xl hover:scale-[1.02] text-white'
            }`}
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                جاري إرسال الطلب...
              </>
            ) : (
              <>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                تأكيد الطلب
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}



