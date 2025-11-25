import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { getMyProfile } from '~/lib/services/auth';
import { listJoinedTendersByUser } from '~/lib/services/tender';
import type { Tender } from '~/lib/types/tender';

export default function JoinedTendersPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tenders, setTenders] = useState<Tender[]>([]);

  const load = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);

      const profile = await getMyProfile();
      const userId = (profile as any)?.userId;
      if (!userId) throw new Error('تعذر تحديد المستخدم');

      const res = await listJoinedTendersByUser(Number(userId));
      const data = (res as any)?.data ?? (res as any);
      setTenders(Array.isArray(data) ? (data as Tender[]) : []);
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل المناقصات المنضم إليها');
      setTenders([]);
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

  const formatDate = (value?: string | null) => {
    if (!value) return 'غير متوفر';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return 'غير متوفر';
    try {
      return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return d.toLocaleDateString();
    }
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
            المناقصات المنضم إليها
          </h1>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
            <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل المناقصات...</p>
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
        ) : tenders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-purple-50 border border-purple-200 flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              لم تنضم إلى أي مناقصات بعد
            </h3>
            <p className="text-sm text-gray-500 text-center mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
              استكشف المناقصات المفتوحة وانضم إليها لعرضها هنا
            </p>
            <Link
              to="/tenders"
              className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              استكشف المناقصات
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tenders.map((item) => {
              const id = (item as any).tenderId || (item as any).id;
              return (
                <div
                  key={String(id)}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  {/* Card Header */}
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-gray-100">
                    <div className="flex items-start justify-between">
                      <div className="text-left">
                        <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>الكمية</p>
                        <p className="font-semibold text-gray-800" style={{ fontFamily: 'Cairo, sans-serif' }}>
                          {(item.quantity ?? '-') + (item.unit ? ` ${item.unit}` : '')}
                        </p>
                      </div>
                      <div className="flex-1 min-w-0 ml-3 text-right">
                        <h3 className="font-bold text-gray-900 truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
                          {item.title || item.cropName || 'مناقصة'}
                        </h3>
                        {item.deliveryLocation && (
                          <p className="text-sm text-gray-500 truncate mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                            {item.deliveryLocation}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4">
                    {/* Budget Info */}
                    <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl mb-4">
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>الميزانية القصوى:</span>
                      </div>
                      <span className="font-bold text-emerald-600" style={{ fontFamily: 'Cairo, sans-serif' }}>{item.maxBudget ?? '-'}</span>
                    </div>

                    {/* End Date */}
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      تاريخ الإغلاق: {formatDate(item.endTime)}
                    </div>

                    {/* Actions */}
                    <Link
                      to={`/tenders/${id}`}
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



