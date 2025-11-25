import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { createTransportProvider } from '~/lib/services/transport';
import { getAuthUser } from '~/lib/storage/auth-storage';

export default function CreateTransportProviderPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Form fields
  const [companyName, setCompanyName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState('');
  const [coverageAreas, setCoverageAreas] = useState('');
  const [description, setDescription] = useState('');
  const [hasRefrigerated, setHasRefrigerated] = useState(false);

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
    const newErrors: Record<string, string> = {};
    if (!companyName.trim()) newErrors.companyName = 'يرجى إدخال اسم الشركة';
    if (!contactPhone.trim()) newErrors.contactPhone = 'يرجى إدخال رقم الهاتف';
    if (!region.trim()) newErrors.region = 'يرجى إدخال المنطقة';
    if (email && !email.includes('@')) newErrors.email = 'بريد إلكتروني غير صالح';
    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userId) {
      setError('لم يتم التعرف على المستخدم');
      return;
    }

    if (!validateFields()) return;

    const dto = {
      companyName: companyName.trim(),
      contactPhone: contactPhone.trim(),
      email: email.trim() || undefined,
      region: region.trim(),
      coverageAreas: coverageAreas.trim().split(',').map(s => s.trim()).filter(Boolean),
      description: description.trim() || undefined,
      hasRefrigeratedVehicles: hasRefrigerated,
      userId,
    };

    setLoading(true);
    setError(null);
    try {
      await createTransportProvider(dto);
      navigate('/transport');
    } catch (e: any) {
      setError(e?.message || 'فشل في إنشاء مزود النقل');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      {/* Hero Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600 to-indigo-600 pb-20"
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
                إضافة مزود نقل جديد
              </h1>
              <p className="text-purple-100 text-sm mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                سجل شركة النقل الخاصة بك
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Form */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-4xl mx-auto px-4 -mt-12"
      >
        <form onSubmit={onSubmit} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          {/* Error */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 mb-6 bg-red-50 rounded-2xl border border-red-200"
            >
              <p className="text-red-700" style={{ fontFamily: 'Cairo, sans-serif' }}>{error}</p>
            </motion.div>
          )}

          {/* Company Name */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              اسم الشركة *
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => { setCompanyName(e.target.value); clearFieldError('companyName'); }}
              placeholder="مثال: شركة النقل السريع"
              className={`w-full p-4 rounded-xl border ${fieldErrors.companyName ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-purple-500 text-right`}
              style={{ fontFamily: 'Cairo, sans-serif' }}
            />
            {fieldErrors.companyName && (
              <p className="text-red-600 text-sm mt-2" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.companyName}</p>
            )}
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 mb-6">
            {/* Phone */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
            >
              <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                رقم الهاتف *
              </label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => { setContactPhone(e.target.value); clearFieldError('contactPhone'); }}
                placeholder="+963 xxx xxx xxx"
                className={`w-full p-4 rounded-xl border ${fieldErrors.contactPhone ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-purple-500 text-right`}
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </motion.div>

            {/* Email */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                البريد الإلكتروني
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearFieldError('email'); }}
                placeholder="example@company.com"
                className={`w-full p-4 rounded-xl border ${fieldErrors.email ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-purple-500`}
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </motion.div>
          </div>

          {/* Region & Coverage */}
          <div className="grid gap-6 md:grid-cols-2 mb-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 }}
            >
              <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                المنطقة *
              </label>
              <input
                type="text"
                value={region}
                onChange={(e) => { setRegion(e.target.value); clearFieldError('region'); }}
                placeholder="مثال: دمشق"
                className={`w-full p-4 rounded-xl border ${fieldErrors.region ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-purple-500 text-right`}
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                مناطق التغطية
              </label>
              <input
                type="text"
                value={coverageAreas}
                onChange={(e) => setCoverageAreas(e.target.value)}
                placeholder="دمشق، حلب، حمص (افصل بفاصلة)"
                className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 text-right"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              />
            </motion.div>
          </div>

          {/* Description */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
            className="mb-6"
          >
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              وصف الشركة
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اكتب وصفاً مختصراً عن خدمات النقل التي تقدمها..."
              rows={4}
              className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 text-right resize-none"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            />
          </motion.div>

          {/* Refrigerated Toggle */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-6 p-4 bg-purple-50 rounded-2xl border border-purple-100"
          >
            <div className="flex items-center justify-between">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasRefrigerated}
                  onChange={(e) => setHasRefrigerated(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
              <span className="flex items-center gap-2 text-gray-700 font-semibold" style={{ fontFamily: 'Cairo, sans-serif' }}>
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                يتوفر لدينا شاحنات مبردة
              </span>
            </div>
          </motion.div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:shadow-xl text-white'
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                إضافة مزود النقل
              </>
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}



