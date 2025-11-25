import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { getMyProfile } from '~/lib/services/auth';
import { listJoinedAuctionsByUser } from '~/lib/services/auction';
import { getCropById } from '~/lib/services/crop';
import type { OpenAuction } from '~/lib/types/auction';

export default function JoinedAuctionsPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [auctions, setAuctions] = useState<OpenAuction[]>([]);
  const [crops, setCrops] = useState<Record<number, any>>({});

  const load = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);

      const profile = await getMyProfile();
      const userId = (profile as any)?.userId;
      if (!userId) throw new Error('تعذر تحديد المستخدم');

      const res = await listJoinedAuctionsByUser(Number(userId));
      const data = (res as any)?.data ?? (res as any);
      const list: OpenAuction[] = Array.isArray(data) ? data : [];
      setAuctions(list);

      // Load crop details
      const uniqueCropIds = Array.from(new Set(list.map(a => a.cropId).filter(Boolean)));
      if (uniqueCropIds.length) {
        const results = await Promise.allSettled(uniqueCropIds.map(id => getCropById(Number(id))));
        const map: Record<number, any> = {};
        results.forEach((r, idx) => {
          const id = uniqueCropIds[idx];
          if (r.status === 'fulfilled') {
            const payload = (r.value as any)?.data ?? r.value;
            map[id] = payload;
          }
        });
        setCrops(map);
      } else {
        setCrops({});
      }
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل المزادات المنضم إليها');
      setAuctions([]);
      setCrops({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      load();
    } else {
      navigate('/login');
    }
  }, [isAuthenticated, load, navigate]);

  const formatDateTime = (value?: string | null) => {
    if (!value) return 'غير متوفر';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return 'غير متوفر';
    try {
      return d.toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });
    } catch {
      return d.toLocaleString();
    }
  };

  const statusLabel = (s?: string | null) => {
    const key = String(s || '').toLowerCase();
    const ar: Record<string, string> = { open: 'مفتوح', closed: 'مغلق', pending: 'قيد الانتظار' };
    return ar[key] || 'غير معروف';
  };

  const statusColor = (s?: string | null) => {
    const key = String(s || '').toLowerCase();
    if (key === 'open') return 'bg-green-100 text-green-700';
    if (key === 'closed') return 'bg-red-100 text-red-700';
    return 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      <div className="w-full max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/account"
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <h1 className="flex-1 text-2xl font-bold text-gray-900 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>
            المزادات المنضم إليها
          </h1>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
            <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل المزادات...</p>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 rounded-2xl border border-red-200">
            <p className="text-center text-red-700 mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            <button
              onClick={load}
              className="block mx-auto px-4 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : auctions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              لم تنضم إلى أي مزادات بعد
            </h3>
            <p className="text-sm text-gray-500 text-center mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
              استكشف المزادات المفتوحة وانضم إليها لعرضها هنا
            </p>
            <Link
              to="/auctions"
              className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              استكشف المزادات
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {auctions.map((a) => {
              const crop = crops[a.cropId];
              return (
                <div
                  key={String(a.auctionId)}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  {/* Card Header */}
                  <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-gray-100">
                    <div className="flex items-start justify-between">
                      {crop?.images?.length > 0 && (
                        <img
                          src={crop.images[0]}
                          alt=""
                          className="w-16 h-16 rounded-xl object-cover"
                        />
                      )}
                      <div className="flex-1 min-w-0 ml-3 text-right">
                        <h3 className="font-bold text-gray-900 truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
                          {a.auctionTitle || 'مزاد'}
                        </h3>
                        <div className="flex items-center justify-end gap-2 mt-1">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${statusColor(a.status)}`}>
                            {statusLabel(a.status)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4">
                    {/* Time Info */}
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {formatDateTime(a.startTime)} → {formatDateTime(a.endTime)}
                    </div>

                    {/* Crop Info */}
                    {crop && (
                      <p className="text-sm text-gray-700 mb-3 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        <span className="font-semibold">المحصول:</span> {crop.name} {crop.variety ? `• ${crop.variety}` : ''} {crop.quantity ? `• ${crop.quantity} ${crop.unit || ''}` : ''}
                      </p>
                    )}

                    {/* Price Info */}
                    <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl mb-4">
                      <div className="text-left">
                        <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>الزيادة الدنيا</p>
                        <p className="font-semibold text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>{a.minIncrement || '-'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر الحالي</p>
                        <p className="font-bold text-emerald-600 text-lg" style={{ fontFamily: 'Cairo, sans-serif' }}>{a.currentPrice ?? '-'}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <Link
                      to={`/auctions/${a.auctionId}`}
                      className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
                      style={{ fontFamily: 'Cairo, sans-serif' }}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      التفاصيل
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}



