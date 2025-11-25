import { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { getFarmById } from '~/lib/services/farm';
import type { Farm } from '~/lib/types/farm';

export default function FarmDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) {
      setError('معرّف المزرعة غير صالح');
      setLoading(false);
      return;
    }
    try {
      setError(null);
      setLoading(true);
      const res = await getFarmById(Number(id));
      const data = (res as any)?.data ?? res;
      setFarm(data as Farm);
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل تفاصيل المزرعة');
      setFarm(null);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
          <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل المزرعة...</p>
        </div>
      </div>
    );
  }

  if (error || !farm) {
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
            to="/farms"
            className="mt-4 px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            العودة للمزارع
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 pb-20">
        <div className="w-full max-w-4xl mx-auto px-4 pt-8">
          <div className="flex items-center gap-4 mb-4">
            <Link
              to="/farms"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <div className="flex-1 text-right">
              <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {farm.name}
              </h1>
              {(farm.city || farm.governorate) && (
                <p className="text-emerald-100 text-sm mt-1 flex items-center justify-end gap-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {[farm.city, farm.governorate, farm.country].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-4xl mx-auto px-4 -mt-12">
        {/* Farm Info Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
            معلومات المزرعة
          </h3>
          
          <div className="grid gap-4 md:grid-cols-2">
            {/* Area */}
            {farm.area && (
              <div className="p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>المساحة</p>
                    <p className="text-base font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>{farm.area}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Ownership Type */}
            {farm.landOwnershipType && (
              <div className="p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>نوع الملكية</p>
                    <p className="text-base font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {farm.landOwnershipType === 'owned' ? 'ملك' : farm.landOwnershipType === 'rented' ? 'إيجار' : farm.landOwnershipType === 'partnership' ? 'شراكة' : farm.landOwnershipType}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Storage Capability */}
            <div className="p-4 bg-gray-50 rounded-2xl md:col-span-2">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${farm.canStoreAfterHarvest ? 'bg-green-100' : 'bg-red-100'} flex items-center justify-center shrink-0`}>
                  <svg className={`w-5 h-5 ${farm.canStoreAfterHarvest ? 'text-green-600' : 'text-red-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div className="flex-1 text-right">
                  <p className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>إمكانية التخزين بعد الحصاد</p>
                  <p className={`text-base font-semibold ${farm.canStoreAfterHarvest ? 'text-green-600' : 'text-red-600'}`} style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {farm.canStoreAfterHarvest ? 'متاح' : 'غير متاح'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Location Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
            الموقع
          </h3>
          
          <div className="space-y-3">
            {farm.country && (
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {farm.country === 'SYR' ? 'سوريا' : farm.country === 'JOR' ? 'الأردن' : farm.country === 'LBN' ? 'لبنان' : farm.country}
                </span>
                <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>الدولة</span>
              </div>
            )}
            {farm.governorate && (
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>{farm.governorate}</span>
                <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>المحافظة</span>
              </div>
            )}
            {farm.city && (
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>{farm.city}</span>
                <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>المدينة</span>
              </div>
            )}
            {farm.village && (
              <div className="flex justify-between items-center py-2">
                <span className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>{farm.village}</span>
                <span className="text-sm text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>القرية</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Link
            to={`/farms/${farm.farmId}/edit`}
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            تعديل المزرعة
          </Link>
          <Link
            to="/crops/new"
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            إضافة محصول
          </Link>
        </div>
      </div>
    </div>
  );
}



