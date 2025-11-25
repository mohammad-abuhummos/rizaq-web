import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { listFarmsByUser, deleteFarm } from '~/lib/services/farm';
import { getAuthUser } from '~/lib/storage/auth-storage';
import type { Farm } from '~/lib/types/farm';

export default function FarmsListPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Farm | null>(null);

  const loadFarms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const u = await getAuthUser<any>();
      const uid = u?.userId || u?.id;
      setUserId(uid);

      if (uid) {
        const res = await listFarmsByUser(uid);
        const data = (res as any)?.data ?? res;
        setFarms(Array.isArray(data) ? data : []);
      }
    } catch (e: any) {
      setError(e?.message || 'فشل في تحميل المزارع');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadFarms();
    } else {
      navigate('/login');
    }
  }, [isAuthenticated, loadFarms, navigate]);

  const handleDelete = async (farm: Farm) => {
    if (!userId) return;
    
    setDeletingId(farm.farmId);
    try {
      await deleteFarm(farm.farmId, userId);
      setShowDeleteConfirm(null);
      loadFarms();
    } catch (e: any) {
      alert(e?.message || 'فشل في حذف المزرعة');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      <div className="w-full max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
            مزارعي
          </h1>
          
          {/* Add Farm Button */}
          <Link
            to="/farms/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            إضافة مزرعة جديدة
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200 mb-6">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            <span className="text-blue-700" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل المزارع...</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-200 mb-6">
            <svg className="w-5 h-5 text-red-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-700 flex-1" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</span>
          </div>
        )}

        {/* Empty State */}
        {!loading && farms.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              لا توجد مزارع
            </h3>
            <p className="text-gray-500 text-center" style={{ fontFamily: 'Cairo, sans-serif' }}>
              ابدأ بإضافة مزرعتك الأولى
            </p>
          </div>
        )}

        {/* Farms Grid */}
        {!loading && farms.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {farms.map((farm) => (
              <div
                key={farm.farmId}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300"
              >
                {/* Farm Header */}
                <div className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {farm.name}
                  </h3>
                  
                  {/* Location */}
                  {(farm.city || farm.governorate) && (
                    <div className="flex items-center gap-2 text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {[farm.city, farm.governorate, farm.country].filter(Boolean).join(', ')}
                    </div>
                  )}
                </div>

                {/* Farm Details */}
                <div className="p-5">
                  <div className="p-3 bg-gray-50 rounded-xl mb-4 space-y-2">
                    {farm.area && (
                      <div className="flex justify-between">
                        <span className="text-gray-900 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>{farm.area}</span>
                        <span className="text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>المساحة</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className={`font-semibold ${farm.canStoreAfterHarvest ? 'text-green-600' : 'text-red-600'}`} style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {farm.canStoreAfterHarvest ? 'متاح' : 'غير متاح'}
                      </span>
                      <span className="text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>التخزين بعد الحصاد</span>
                    </div>
                  </div>

                  {/* View Details Button */}
                  <Link
                    to={`/farms/${farm.farmId}`}
                    className="flex items-center justify-center gap-2 w-full py-3 mb-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    عرض التفاصيل
                  </Link>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Link
                      to={`/farms/${farm.farmId}/edit`}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                      style={{ fontFamily: 'Cairo, sans-serif' }}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      تعديل
                    </Link>
                    <button
                      onClick={() => setShowDeleteConfirm(farm)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors"
                      style={{ fontFamily: 'Cairo, sans-serif' }}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      حذف
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900 text-center mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
              حذف المزرعة
            </h3>
            <p className="text-gray-600 text-center mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
              هل أنت متأكد من حذف "{showDeleteConfirm.name}"؟
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
                style={{ fontFamily: 'Cairo, sans-serif' }}
                disabled={deletingId !== null}
              >
                إلغاء
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                style={{ fontFamily: 'Cairo, sans-serif' }}
                disabled={deletingId !== null}
              >
                {deletingId === showDeleteConfirm.farmId ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    جاري الحذف...
                  </>
                ) : (
                  'حذف'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



