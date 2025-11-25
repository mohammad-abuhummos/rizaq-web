import { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { getFarmById, updateFarm } from '~/lib/services/farm';
import { getAuthUser } from '~/lib/storage/auth-storage';
import type { Farm, UpdateFarmDto } from '~/lib/types/farm';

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

export default function EditFarmPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [userId, setUserId] = useState<number | null>(null);
  const [farm, setFarm] = useState<Farm | null>(null);
  const [loadingFarm, setLoadingFarm] = useState(true);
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

  const loadFarm = useCallback(async () => {
    if (!id) {
      setError('معرّف المزرعة غير صالح');
      setLoadingFarm(false);
      return;
    }
    try {
      setLoadingFarm(true);
      const res = await getFarmById(Number(id));
      const data = (res as any)?.data ?? res;
      setFarm(data as Farm);

      // Populate form
      setName(data.name || '');
      setCountry(data.country || '');
      setGovernorate(data.governorate || '');
      setCity(data.city || '');
      setVillage(data.village || '');
      setArea(data.area || '');
      setLandOwnershipType(data.landOwnershipType || '');
      setCanStoreAfterHarvest(data.canStoreAfterHarvest || false);
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل بيانات المزرعة');
    } finally {
      setLoadingFarm(false);
    }
  }, [id]);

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
    loadFarm();
  }, [isAuthenticated, navigate, loadFarm]);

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
    
    if (!userId || !id) {
      setError('بيانات غير مكتملة');
      return;
    }

    if (!validateFields()) return;

    const dto: UpdateFarmDto = {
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
      await updateFarm(Number(id), userId, dto);
      navigate('/farms');
    } catch (e: any) {
      setError(e?.message || 'فشل في تحديث المزرعة');
    } finally {
      setLoading(false);
    }
  };

  if (loadingFarm) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
          <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  if (!farm) {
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
            {error || 'المزرعة غير موجودة'}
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
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-blue-600 to-indigo-600 pb-20"
      >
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
                تعديل المزرعة
              </h1>
              <p className="text-blue-100 text-sm mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                قم بتحديث بيانات المزرعة
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Form */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-4xl mx-auto px-4 -mt-12"
      >
        <form onSubmit={onSubmit} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          {/* Error Message */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 mb-6 bg-red-50 rounded-2xl border border-red-200"
            >
              <p className="text-red-700" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            </motion.div>
          )}

          {/* Farm Name */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              اسم المزرعة *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); clearFieldError('name'); }}
              placeholder="مثال: مزرعة الخير"
              className={`w-full p-4 rounded-xl border ${fieldErrors.name ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right transition-all`}
              style={{ fontFamily: 'Cairo, sans-serif' }}
            />
            {fieldErrors.name && (
              <p className="text-red-600 text-sm mt-2 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.name}</p>
            )}
          </motion.div>

          {/* Country */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-6"
          >
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
              </svg>
              الدولة *
            </label>
            <select
              value={country}
              onChange={(e) => { setCountry(e.target.value); clearFieldError('country'); }}
              className={`w-full p-4 rounded-xl border ${fieldErrors.country ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right transition-all text-gray-900 bg-white`}
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              <option value="" className="text-gray-500">اختر الدولة</option>
              {COUNTRIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </motion.div>

          {/* Location Info Card */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6 p-4 bg-gray-50 rounded-2xl"
          >
            <h3 className="flex items-center gap-2 text-gray-700 font-semibold mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              معلومات الموقع
            </h3>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>المحافظة *</label>
                <input
                  type="text"
                  value={governorate}
                  onChange={(e) => { setGovernorate(e.target.value); clearFieldError('governorate'); }}
                  className={`w-full p-3 rounded-xl border ${fieldErrors.governorate ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>المدينة *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => { setCity(e.target.value); clearFieldError('city'); }}
                  className={`w-full p-3 rounded-xl border ${fieldErrors.city ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>القرية *</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => { setVillage(e.target.value); clearFieldError('village'); }}
                  className={`w-full p-3 rounded-xl border ${fieldErrors.village ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>
            </div>
          </motion.div>

          {/* Farm Details Card */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            className="mb-6 p-4 bg-gray-50 rounded-2xl"
          >
            <h3 className="flex items-center gap-2 text-gray-700 font-semibold mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
              تفاصيل المزرعة
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>المساحة *</label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => { setArea(e.target.value); clearFieldError('area'); }}
                  className={`w-full p-3 rounded-xl border ${fieldErrors.area ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>
              <div>
                <label className="text-gray-600 text-sm mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>نوع الملكية *</label>
                <select
                  value={landOwnershipType}
                  onChange={(e) => { setLandOwnershipType(e.target.value); clearFieldError('landOwnershipType'); }}
                  className={`w-full p-3 rounded-xl border ${fieldErrors.landOwnershipType ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right text-gray-900 bg-white`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  <option value="" className="text-gray-500">اختر نوع الملكية</option>
                  {OWNERSHIP_TYPES.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>

          {/* Can Store Toggle */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6 p-4 bg-white rounded-2xl border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={canStoreAfterHarvest}
                  onChange={(e) => setCanStoreAfterHarvest(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
              <span className="flex items-center gap-2 text-gray-700 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                إمكانية التخزين بعد الحصاد
              </span>
            </div>
          </motion.div>

          {/* Submit Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-xl text-white'
            }`}
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                جاري الحفظ...
              </>
            ) : (
              <>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                حفظ التعديلات
              </>
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}


