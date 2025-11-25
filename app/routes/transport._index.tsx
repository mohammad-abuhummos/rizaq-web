import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { Header } from '~/components/Header';
import { getTransportProviders } from '~/lib/services/transport';
import type { TransportProvider } from '~/lib/types/transport';

export default function TransportProvidersPage() {
  const [providers, setProviders] = useState<TransportProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getTransportProviders();
      const data = (res as any)?.data ?? res;
      setProviders(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'فشل في تحميل مزودي النقل');
      setProviders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-orange-500 to-amber-500 pb-16"
      >
        <div className="w-full max-w-6xl mx-auto px-4 py-12">
          <div className="text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-4xl font-bold text-white mb-4" 
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              خدمات النقل
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-orange-100 text-lg mb-6" 
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              استعرض مزودي خدمات النقل المتاحين
            </motion.p>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Link
                to="/transport/new"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-orange-600 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                تسجيل كمزود نقل
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Quick Links */}
      <div className="w-full max-w-6xl mx-auto px-4 -mt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { to: '/transport/prices', icon: '💰', color: 'green', label: 'أسعار النقل' },
            { to: '/transport/new', icon: '📋', color: 'blue', label: 'تسجيل كمزود' },
            { to: '/transport/prices', icon: '🏛️', color: 'purple', label: 'الأسعار الرسمية' },
            { to: '/transport/prices', icon: '💸', color: 'amber', label: 'أرخص الأسعار' },
          ].map((link, idx) => (
            <motion.div
              key={link.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * idx }}
            >
              <Link
                to={link.to}
                className="block bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 text-center hover:scale-105"
              >
                <div className={`w-12 h-12 rounded-full bg-${link.color}-100 flex items-center justify-center mx-auto mb-2 text-2xl`}>
                  {link.icon}
                </div>
                <span className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>{link.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Providers List */}
      <div className="w-full max-w-6xl mx-auto px-4">
        <motion.h2 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-xl font-bold text-gray-900 mb-4" 
          style={{ fontFamily: 'Cairo, sans-serif' }}
        >
          مزودي خدمات النقل
        </motion.h2>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mb-4"></div>
            <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل مزودي النقل...</p>
          </div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-4 bg-red-50 rounded-2xl border border-red-200 mb-4"
          >
            <p className="text-red-700" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            <button
              onClick={load}
              className="mt-3 px-4 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              إعادة المحاولة
            </button>
          </motion.div>
        )}

        {!loading && providers.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl border border-gray-100"
          >
            <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              لا يوجد مزودي نقل متاحين حالياً
            </h3>
            <p className="text-sm text-gray-500 text-center mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
              كن أول من يسجل كمزود خدمات نقل
            </p>
            <Link
              to="/transport/new"
              className="px-6 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              سجل الآن
            </Link>
          </motion.div>
        )}

        {!loading && providers.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {providers.map((provider, idx) => (
              <motion.div
                key={provider.transportProviderId ?? idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <Link
                  to={`/transport/${provider.transportProviderId}`}
                  className="block bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
                >
                  {/* Card Header */}
                  <div className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                        <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0 text-right">
                        <h3 className="font-bold text-gray-900 truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
                          {provider.user?.fullName || 'اسم غير معروف'}
                        </h3>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${provider.isVerified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {provider.isVerified ? 'نشط' : 'غير نشط'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 space-y-2">
                    {provider.user?.phone && (
                      <div className="flex items-center justify-end gap-2 text-sm text-gray-600">
                        <span style={{ fontFamily: 'Cairo, sans-serif' }}>{provider.user.phone}</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                    )}
                    {provider.coveredAreas && (
                      <div className="flex items-center justify-end gap-2 text-sm text-gray-600">
                        <span className="truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>{provider.coveredAreas}</span>
                        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                    )}
                    {provider.estimatedPricePerKm && (
                      <div className="flex items-center justify-end gap-2 text-sm text-gray-600">
                        <span style={{ fontFamily: 'Cairo, sans-serif' }}>{provider.estimatedPricePerKm} درهم/كم</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
                    <span className="flex items-center justify-center gap-2 text-sm text-orange-600 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      عرض التفاصيل
                      <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
