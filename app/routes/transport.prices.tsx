import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { Header } from '~/components/Header';
import { getTransportRegions, getOfficialTransportPrice, getCheapestTransportPrice } from '~/lib/services/transport';

interface PriceResult {
  price?: number;
  message?: string;
  fromRegion?: string;
  toRegion?: string;
  distanceKm?: number;
}

export default function TransportPricesPage() {
  const [regions, setRegions] = useState<string[]>([]);
  const [loadingRegions, setLoadingRegions] = useState(true);

  // Form fields
  const [fromRegion, setFromRegion] = useState('');
  const [toRegion, setToRegion] = useState('');
  const [distanceKm, setDistanceKm] = useState('');

  // Results
  const [officialResult, setOfficialResult] = useState<PriceResult | null>(null);
  const [cheapestResult, setCheapestResult] = useState<PriceResult | null>(null);
  const [loadingOfficial, setLoadingOfficial] = useState(false);
  const [loadingCheapest, setLoadingCheapest] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRegions();
  }, []);

  const loadRegions = async () => {
    try {
      setLoadingRegions(true);
      const res = await getTransportRegions();
      const list = (res as any)?.data || res || [];
      setRegions(Array.isArray(list) ? list : []);
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل المناطق');
    } finally {
      setLoadingRegions(false);
    }
  };

  const validateForm = (): boolean => {
    if (!fromRegion) {
      setError('الرجاء اختيار منطقة الانطلاق');
      return false;
    }
    if (!toRegion) {
      setError('الرجاء اختيار منطقة الوصول');
      return false;
    }
    if (fromRegion === toRegion) {
      setError('منطقة الانطلاق والوصول لا يمكن أن تكون نفسها');
      return false;
    }
    setError(null);
    return true;
  };

  const handleGetOfficialPrice = async () => {
    if (!validateForm()) return;

    try {
      setLoadingOfficial(true);
      const dto = {
        fromRegion,
        toRegion,
        distanceKm: distanceKm ? Number(distanceKm) : undefined,
      };
      const res = await getOfficialTransportPrice(dto);
      const data = (res as any)?.data ?? res;
      setOfficialResult(data);
    } catch (e: any) {
      setError(e?.message || 'فشل جلب السعر الرسمي');
      setOfficialResult(null);
    } finally {
      setLoadingOfficial(false);
    }
  };

  const handleGetCheapestPrice = async () => {
    if (!validateForm()) return;

    try {
      setLoadingCheapest(true);
      const dto = {
        fromRegion,
        toRegion,
        distanceKm: distanceKm ? Number(distanceKm) : undefined,
      };
      const res = await getCheapestTransportPrice(dto);
      const data = (res as any)?.data ?? res;
      setCheapestResult(data);
    } catch (e: any) {
      setError(e?.message || 'فشل جلب أرخص سعر');
      setCheapestResult(null);
    } finally {
      setLoadingCheapest(false);
    }
  };

  const handleGetBothPrices = async () => {
    if (!validateForm()) return;
    await Promise.all([handleGetOfficialPrice(), handleGetCheapestPrice()]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-orange-500 to-amber-500 pb-20"
      >
        <div className="w-full max-w-4xl mx-auto px-4 pt-8">
          <div className="flex items-center gap-4 mb-4">
            <Link
              to="/transport"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <div className="flex-1 text-right">
              <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                حاسبة أسعار النقل
              </h1>
              <p className="text-orange-100 text-sm mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                احسب تكلفة النقل بين المحافظات
              </p>
            </div>
          </div>

          {/* Info Banner */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 flex items-start gap-3"
          >
            <svg className="w-6 h-6 text-white flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-white/90" style={{ fontFamily: 'Cairo, sans-serif' }}>
              قارن بين الأسعار الرسمية والأسعار المخفضة لتوفير تكاليف النقل
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Content */}
      <div className="w-full max-w-4xl mx-auto px-4 -mt-12 pb-12">
        {/* Form Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 mb-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
            </div>
            <div className="flex-1 text-right">
              <h2 className="font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>معلومات الرحلة</h2>
              <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>اختر نقاط البداية والنهاية</p>
            </div>
          </div>

          {/* Error */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 mb-6 bg-red-50 rounded-2xl border border-red-200 flex items-center gap-3"
            >
              <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            </motion.div>
          )}

          <div className="grid gap-6 md:grid-cols-2 mb-6">
            {/* From Region */}
            <div>
              <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>
                من محافظة
              </label>
              <select
                value={fromRegion}
                onChange={(e) => setFromRegion(e.target.value)}
                disabled={loadingRegions}
                className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-right text-gray-900 bg-white disabled:text-gray-400 disabled:bg-gray-50"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                <option value="" className="text-gray-500">{loadingRegions ? 'جاري التحميل...' : 'اختر المنطقة'}</option>
                {regions.map((region) => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>

            {/* To Region */}
            <div>
              <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>
                إلى محافظة
              </label>
              <select
                value={toRegion}
                onChange={(e) => setToRegion(e.target.value)}
                disabled={loadingRegions}
                className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-right text-gray-900 bg-white disabled:text-gray-400 disabled:bg-gray-50"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                <option value="" className="text-gray-500">{loadingRegions ? 'جاري التحميل...' : 'اختر المنطقة'}</option>
                {regions.map((region) => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Distance */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>اختياري</span>
              <label className="text-gray-700 font-semibold text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>
                المسافة (كم)
              </label>
            </div>
            <div className="relative">
              <input
                type="number"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                placeholder="أدخل المسافة"
                className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-right pr-12"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
              <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>

          {/* Calculate Button */}
          <motion.button
            onClick={handleGetBothPrices}
            disabled={loadingOfficial || loadingCheapest}
            whileHover={{ scale: (loadingOfficial || loadingCheapest) ? 1 : 1.02 }}
            whileTap={{ scale: (loadingOfficial || loadingCheapest) ? 1 : 0.98 }}
            className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 ${
              (loadingOfficial || loadingCheapest)
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:shadow-xl text-white'
            }`}
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            {(loadingOfficial || loadingCheapest) ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                جاري الحساب...
              </>
            ) : (
              <>
                احسب جميع الأسعار
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Results Section */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Official Price Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="flex-1 text-right mr-3">
                <h3 className="font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر الرسمي</h3>
                <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر الحكومي المعتمد</p>
              </div>
            </div>

            {officialResult ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-blue-50 rounded-2xl p-4 border border-blue-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-blue-700" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر المقدر</span>
                </div>
                <div className="flex items-baseline justify-end gap-2">
                  <span className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>ل.س</span>
                  <span className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {officialResult.price?.toLocaleString() || 'غير متوفر'}
                  </span>
                </div>
                {officialResult.message && (
                  <p className="text-sm text-gray-600 mt-2 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{officialResult.message}</p>
                )}
              </motion.div>
            ) : (
              <div className="bg-gray-50 rounded-2xl p-6 text-center">
                <svg className="w-12 h-12 mx-auto text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>قم باختيار المنطقتين للحساب</p>
              </div>
            )}

            <motion.button
              onClick={handleGetOfficialPrice}
              disabled={loadingOfficial}
              whileHover={{ scale: loadingOfficial ? 1 : 1.02 }}
              whileTap={{ scale: loadingOfficial ? 1 : 0.98 }}
              className={`w-full mt-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 ${
                loadingOfficial
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {loadingOfficial ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                'احسب السعر الرسمي'
              )}
            </motion.button>
          </motion.div>

          {/* Cheapest Price Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 relative overflow-hidden"
          >
            {/* Recommended Badge */}
            <div className="absolute top-4 left-4 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
              موصى به
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div className="flex-1 text-right mr-3">
                <h3 className="font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>أرخص سعر</h3>
                <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>أفضل عرض متاح</p>
              </div>
            </div>

            {cheapestResult ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-green-50 rounded-2xl p-4 border border-green-100"
              >
                <div className="flex items-center justify-between mb-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-green-700" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر المقدر</span>
                </div>
                <div className="flex items-baseline justify-end gap-2">
                  <span className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>ل.س</span>
                  <span className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                    {cheapestResult.price?.toLocaleString() || 'غير متوفر'}
                  </span>
                </div>
                {cheapestResult.message && (
                  <p className="text-sm text-gray-600 mt-2 text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>{cheapestResult.message}</p>
                )}
              </motion.div>
            ) : (
              <div className="bg-gray-50 rounded-2xl p-6 text-center">
                <svg className="w-12 h-12 mx-auto text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>قم باختيار المنطقتين للحساب</p>
              </div>
            )}

            <motion.button
              onClick={handleGetCheapestPrice}
              disabled={loadingCheapest}
              whileHover={{ scale: loadingCheapest ? 1 : 1.02 }}
              whileTap={{ scale: loadingCheapest ? 1 : 0.98 }}
              className={`w-full mt-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 ${
                loadingCheapest
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              {loadingCheapest ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                'احسب أرخص سعر'
              )}
            </motion.button>
          </motion.div>
        </div>

        {/* Help Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 bg-gray-100 rounded-3xl p-6"
        >
          <div className="flex items-center gap-3 mb-3">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="font-semibold text-gray-800" style={{ fontFamily: 'Cairo, sans-serif' }}>كيف يعمل النظام؟</h3>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>
            نوفر لك طريقتين لحساب تكلفة النقل: السعر الرسمي المعتمد من الحكومة، أو أرخص سعر متاح من شركات النقل المسجلة لدينا.
          </p>
        </motion.div>
      </div>
    </div>
  );
}


