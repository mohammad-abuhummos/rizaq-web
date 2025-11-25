import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { Header } from '~/components/Header';
import { getTransportProviderById, getProviderVehicles } from '~/lib/services/transport';
import type { TransportProvider, Vehicle } from '~/lib/types/transport';

export default function TransportProviderDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [provider, setProvider] = useState<TransportProvider | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'vehicles'>('info');

  useEffect(() => {
    if (!id) {
      navigate('/transport');
      return;
    }
    loadProvider();
  }, [id, navigate]);

  const loadProvider = async () => {
    try {
      setLoading(true);
      const res = await getTransportProviderById(Number(id));
      const data = (res as any)?.data ?? res;
      setProvider(data as TransportProvider);
      // Also load vehicles if they're included in response
      if (data?.vehicles && Array.isArray(data.vehicles)) {
        setVehicles(data.vehicles);
      }
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل بيانات مزود النقل');
    } finally {
      setLoading(false);
    }
  };

  const loadVehicles = async () => {
    if (!id) return;
    try {
      setLoadingVehicles(true);
      const res = await getProviderVehicles(Number(id));
      const data = (res as any)?.data ?? res;
      setVehicles(Array.isArray(data) ? data : []);
    } catch (e: any) {
      console.error('Failed to load vehicles:', e);
    } finally {
      setLoadingVehicles(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'vehicles' && vehicles.length === 0 && !loadingVehicles && provider) {
      loadVehicles();
    }
  }, [activeTab, provider]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (error || !provider) {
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
            {error || 'مزود النقل غير موجود'}
          </h2>
          <Link
            to="/transport"
            className="mt-4 px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-colors"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            العودة للقائمة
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
        className="bg-gradient-to-r from-green-600 to-emerald-600 pb-24"
      >
        <div className="w-full max-w-4xl mx-auto px-4 pt-8">
          <div className="flex items-center gap-4 mb-6">
            <Link
              to="/transport"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <div className="flex-1 text-right">
              <motion.h1 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="text-2xl font-bold text-white" 
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                {provider.user?.fullName || 'مزود نقل'}
              </motion.h1>
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-end gap-4 mt-2"
              >
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  provider.isVerified 
                    ? 'bg-white/20 text-white' 
                    : 'bg-yellow-500/20 text-yellow-200'
                }`} style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {provider.isVerified ? '✓ موثق' : 'غير موثق'}
                </span>
                {provider.coveredAreas && (
                  <span className="flex items-center gap-1 text-green-100">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <span style={{ fontFamily: 'Cairo, sans-serif' }}>{provider.coveredAreas}</span>
                  </span>
                )}
              </motion.div>
            </div>
          </div>

          {/* Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-8"
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {provider.estimatedPricePerKm || 0}
              </div>
              <div className="text-green-200 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>درهم/كم</div>
            </div>
            <div className="w-px h-10 bg-white/30"></div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {provider.workersAvailable || 0}
              </div>
              <div className="text-green-200 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>عمال متاحين</div>
            </div>
            <div className="w-px h-10 bg-white/30"></div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white" style={{ fontFamily: 'Cairo, sans-serif' }}>
                {vehicles.length || provider.vehicles?.length || 0}
              </div>
              <div className="text-green-200 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>مركبات</div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Content */}
      <div className="w-full max-w-4xl mx-auto px-4 -mt-12">
        {/* Tab Selector */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-2 mb-6 flex gap-2"
        >
          <button
            onClick={() => setActiveTab('info')}
            className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'info'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            معلومات المزود
          </button>
          <button
            onClick={() => setActiveTab('vehicles')}
            className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'vehicles'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            المركبات
          </button>
        </motion.div>

        {/* Info Tab */}
        {activeTab === 'info' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Contact Card */}
            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6">
              <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                معلومات التواصل
              </h3>

              <div className="space-y-3">
                {provider.user?.phone && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <a href={`tel:${provider.user.phone}`} className="text-green-600 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {provider.user.phone}
                    </a>
                    <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>الهاتف</span>
                  </div>
                )}
                {provider.user?.email && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <a href={`mailto:${provider.user.email}`} className="text-green-600 font-semibold">
                      {provider.user.email}
                    </a>
                    <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>البريد الإلكتروني</span>
                  </div>
                )}
              </div>
            </div>

            {/* Provider Details Card */}
            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6">
              <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                تفاصيل الخدمة
              </h3>

              <div className="space-y-3">
                {provider.accountType && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <span className="text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {provider.accountType}
                    </span>
                    <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>نوع الحساب</span>
                  </div>
                )}
                {provider.coveredAreas && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <span className="text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {provider.coveredAreas}
                    </span>
                    <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>المناطق المغطاة</span>
                  </div>
                )}
                {provider.availabilityHours && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <span className="text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {provider.availabilityHours}
                    </span>
                    <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>ساعات العمل</span>
                  </div>
                )}
                {provider.workersAvailable !== undefined && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <span className="text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {provider.workersAvailable} عامل
                    </span>
                    <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>عدد العمال المتاحين</span>
                  </div>
                )}
                {provider.estimatedPricePerKm !== undefined && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <span className="text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {provider.estimatedPricePerKm} درهم/كم
                    </span>
                    <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر التقديري</span>
                  </div>
                )}
                {provider.preferredPaymentMethod && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <span className="text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {provider.preferredPaymentMethod}
                    </span>
                    <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>طريقة الدفع المفضلة</span>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Info Card */}
            {(provider.walletAccount || provider.bankAccountNumber || provider.iban) && (
              <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6">
                <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  معلومات الدفع
                </h3>

                <div className="space-y-3">
                  {provider.walletAccount && (
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {provider.walletAccount}
                      </span>
                      <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>المحفظة / الحساب</span>
                    </div>
                  )}
                  {provider.bankAccountNumber && (
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-800 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {provider.bankAccountNumber}
                      </span>
                      <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>رقم الحساب البنكي</span>
                    </div>
                  )}
                  {provider.iban && (
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-800 font-semibold text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {provider.iban}
                      </span>
                      <span className="text-gray-500 text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>IBAN</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Description Card */}
            {provider.availabilityDescription && (
              <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6">
                <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                  وصف التوفر
                </h3>
                <p className="text-gray-600 leading-relaxed text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {provider.availabilityDescription}
                </p>
              </div>
            )}

            {/* Contact Button */}
            {provider.user?.phone && (
              <motion.a
                href={`tel:${provider.user.phone}`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="block w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg text-center"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                تواصل الآن
              </motion.a>
            )}
          </motion.div>
        )}

        {/* Vehicles Tab */}
        {activeTab === 'vehicles' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {loadingVehicles ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600 mb-4"></div>
                <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل المركبات...</p>
              </div>
            ) : vehicles.length === 0 ? (
              <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8m-5 5h2.586a1 1 0 01.707.293l2.414 2.414a1 1 0 00.707.293h3.172a1 1 0 00.707-.293l2.414-2.414a1 1 0 01.707-.293H20" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  لا توجد مركبات مسجلة
                </h3>
                <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  لم يتم تسجيل أي مركبات لهذا المزود حتى الآن
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {vehicles.map((vehicle, idx) => (
                  <motion.div
                    key={vehicle.transportVehicleId ?? vehicle.vehicleId ?? idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white rounded-2xl shadow-lg border border-gray-100 p-5"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        vehicle.isVerified 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-yellow-100 text-yellow-700'
                      }`} style={{ fontFamily: 'Cairo, sans-serif' }}>
                        {vehicle.isVerified ? 'موثق' : 'غير موثق'}
                      </div>
                      <div className="flex items-center gap-2">
                        {vehicle.hasTools && (
                          <span className="text-blue-500" title="مجهز بأدوات">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          </span>
                        )}
                        <span className="text-green-600">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                          </svg>
                        </span>
                      </div>
                    </div>
                    <h4 className="font-bold text-gray-800 text-right mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {vehicle.vehicleType || 'نوع غير محدد'}
                    </h4>
                    <div className="space-y-2 text-sm">
                      {vehicle.model && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-800" style={{ fontFamily: 'Cairo, sans-serif' }}>{vehicle.model}</span>
                          <span className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>الموديل</span>
                        </div>
                      )}
                      {vehicle.capacity && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-800" style={{ fontFamily: 'Cairo, sans-serif' }}>{vehicle.capacity}</span>
                          <span className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>السعة</span>
                        </div>
                      )}
                      {vehicle.storageType && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-800" style={{ fontFamily: 'Cairo, sans-serif' }}>{vehicle.storageType}</span>
                          <span className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>نوع التخزين</span>
                        </div>
                      )}
                      {vehicle.pricePerKm !== undefined && (
                        <div className="flex items-center justify-between">
                          <span className="text-green-600 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>{vehicle.pricePerKm} درهم/كم</span>
                          <span className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>السعر</span>
                        </div>
                      )}
                      {vehicle.workersAvailable !== undefined && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-800" style={{ fontFamily: 'Cairo, sans-serif' }}>{vehicle.workersAvailable} عامل</span>
                          <span className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>العمال</span>
                        </div>
                      )}
                      {vehicle.availabilityHours && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-800" style={{ fontFamily: 'Cairo, sans-serif' }}>{vehicle.availabilityHours}</span>
                          <span className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>ساعات العمل</span>
                        </div>
                      )}
                      {vehicle.canProvideLoadingWorkers && (
                        <div className="flex items-center justify-end mt-2">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs" style={{ fontFamily: 'Cairo, sans-serif' }}>
                            يوفر عمال تحميل
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
