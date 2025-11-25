import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { createFarm } from '~/lib/services/farm';
import { getAuthUser } from '~/lib/storage/auth-storage';
import type { CreateFarmDto } from '~/lib/types/farm';

const COUNTRIES = [
  { label: 'سوريا', value: 'SYR' },
  { label: 'الأردن', value: 'JOR' },
  { label: 'لبنان', value: 'LBN' },
];

const OWNERSHIP_TYPES = [
  { label: 'ملك', value: 'owned' },
  { label: 'إيجار', value: 'rented' },
  { label: 'شراكة', value: 'partnership' },
];

export default function CreateFarmPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Form fields
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [city, setCity] = useState('');
  const [village, setVillage] = useState('');
  const [area, setArea] = useState('');
  const [landOwnershipType, setLandOwnershipType] = useState('');
  const [canStoreAfterHarvest, setCanStoreAfterHarvest] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    const loadUser = async () => {
      const u = await getAuthUser<any>();
      setUserId(u?.userId || u?.id || null);
    };
    loadUser();
  }, [isAuthenticated, navigate]);

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      const { [field]: _, ...rest } = prev;
      return rest;
    });
  };

  const validateFields = () => {
    const requiredMessage = 'هذا الحقل مطلوب';
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = requiredMessage;
    if (!country) newErrors.country = requiredMessage;
    if (!governorate.trim()) newErrors.governorate = requiredMessage;
    if (!city.trim()) newErrors.city = requiredMessage;
    if (!village.trim()) newErrors.village = requiredMessage;
    if (!area.trim()) newErrors.area = requiredMessage;
    if (!landOwnershipType) newErrors.landOwnershipType = requiredMessage;

    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userId) {
      setError('المستخدم غير موجود');
      return;
    }

    if (!validateFields()) return;

    const dto: CreateFarmDto = {
      name: name.trim(),
      country: country || '',
      governorate: governorate.trim() || '',
      city: city.trim() || '',
      village: village.trim() || '',
      street: '',
      area: area.trim() || '',
      district: '',
      latitude: 0,
      longitude: 0,
      landOwnershipType: landOwnershipType || '',
      canStoreAfterHarvest,
    };

    setLoading(true);
    setError(null);
    try {
      await createFarm(userId, dto);
      navigate('/farms');
    } catch (e: any) {
      setError(e?.message || 'فشل في إنشاء المزرعة');
    } finally {
      setLoading(false);
    }
  };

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
                إضافة مزرعة جديدة
              </h1>
              <p className="text-emerald-100 text-sm mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                املأ البيانات لإضافة مزرعة إلى حسابك
              </p>
            </div>
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="w-full max-w-4xl mx-auto px-4 -mt-12">
        <form onSubmit={onSubmit} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          {/* Error Message */}
          {error && (
            <div className="p-4 mb-6 bg-red-50 rounded-2xl border border-red-200">
              <p className="text-red-700" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            </div>
          )}

          {/* Farm Name */}
          <div className="mb-6">
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              اسم المزرعة *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); clearFieldError('name'); }}
              placeholder="مثال: مزرعة الخير"
              className={`w-full p-4 rounded-xl border ${fieldErrors.name ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right`}
              style={{ fontFamily: 'Cairo, sans-serif' }}
            />
            {fieldErrors.name && (
              <p className="text-red-600 text-sm mt-2 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.name}</p>
            )}
          </div>

          {/* Country */}
          <div className="mb-6">
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
              الدولة *
            </label>
            <select
              value={country}
              onChange={(e) => { setCountry(e.target.value); clearFieldError('country'); }}
              className={`w-full p-4 rounded-xl border ${fieldErrors.country ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              <option value="" className="text-gray-500">اختر الدولة</option>
              {COUNTRIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            {fieldErrors.country && (
              <p className="text-red-600 text-sm mt-2 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.country}</p>
            )}
          </div>

          {/* Location Info Card */}
          <div className="mb-6 p-4 bg-gray-50 rounded-2xl">
            <h3 className="flex items-center gap-2 text-gray-700 font-semibold mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              معلومات الموقع
            </h3>

            <div className="grid gap-4 md:grid-cols-3">
              {/* Governorate */}
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>المحافظة *</label>
                <input
                  type="text"
                  value={governorate}
                  onChange={(e) => { setGovernorate(e.target.value); clearFieldError('governorate'); }}
                  placeholder="مثال: دمشق"
                  className={`w-full p-3 rounded-xl border ${fieldErrors.governorate ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
                {fieldErrors.governorate && (
                  <p className="text-red-600 text-xs mt-1 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.governorate}</p>
                )}
              </div>

              {/* City */}
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>المدينة *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => { setCity(e.target.value); clearFieldError('city'); }}
                  placeholder="مثال: الغوطة"
                  className={`w-full p-3 rounded-xl border ${fieldErrors.city ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
                {fieldErrors.city && (
                  <p className="text-red-600 text-xs mt-1 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.city}</p>
                )}
              </div>

              {/* Village */}
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>القرية *</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => { setVillage(e.target.value); clearFieldError('village'); }}
                  placeholder="مثال: القرية الشرقية"
                  className={`w-full p-3 rounded-xl border ${fieldErrors.village ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
                {fieldErrors.village && (
                  <p className="text-red-600 text-xs mt-1 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.village}</p>
                )}
              </div>
            </div>
          </div>

          {/* Farm Details Card */}
          <div className="mb-6 p-4 bg-gray-50 rounded-2xl">
            <h3 className="flex items-center gap-2 text-gray-700 font-semibold mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
              تفاصيل المزرعة
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Area */}
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>المساحة *</label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => { setArea(e.target.value); clearFieldError('area'); }}
                  placeholder="مثال: 10 هكتار"
                  className={`w-full p-3 rounded-xl border ${fieldErrors.area ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
                {fieldErrors.area && (
                  <p className="text-red-600 text-xs mt-1 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.area}</p>
                )}
              </div>

              {/* Ownership Type */}
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>نوع الملكية *</label>
                <select
                  value={landOwnershipType}
                  onChange={(e) => { setLandOwnershipType(e.target.value); clearFieldError('landOwnershipType'); }}
                  className={`w-full p-3 rounded-xl border ${fieldErrors.landOwnershipType ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  <option value="" className="text-gray-500">اختر نوع الملكية</option>
                  {OWNERSHIP_TYPES.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                {fieldErrors.landOwnershipType && (
                  <p className="text-red-600 text-xs mt-1 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.landOwnershipType}</p>
                )}
              </div>
            </div>
          </div>

          {/* Can Store After Harvest */}
          <div className="mb-6 p-4 bg-white rounded-2xl border border-gray-200">
            <div className="flex items-center justify-between">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={canStoreAfterHarvest}
                  onChange={(e) => setCanStoreAfterHarvest(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
              <span className="flex items-center gap-2 text-gray-700 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                إمكانية التخزين بعد الحصاد
              </span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-xl hover:scale-[1.02] text-white'
            }`}
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                جاري الإنشاء...
              </>
            ) : (
              <>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                إضافة المزرعة
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}


