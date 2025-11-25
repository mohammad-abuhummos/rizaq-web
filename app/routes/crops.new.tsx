import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { motion } from 'framer-motion';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { createCrop } from '~/lib/services/crop';
import { listFarmsByUser } from '~/lib/services/farm';
import { listProducts } from '~/lib/services/product';
import { getAuthUser } from '~/lib/storage/auth-storage';

const QUALITY_GRADES = [
  { label: 'A', value: 'A' },
  { label: 'B', value: 'B' },
  { label: 'C', value: 'C' },
  { label: 'D', value: 'D' },
];

const SIZE_OPTIONS = [
  { label: 'صغير (Small)', value: 'Small' },
  { label: 'متوسط (Medium)', value: 'Medium' },
  { label: 'كبير (Large)', value: 'Large' },
  { label: 'كبير جدًا (X-Large)', value: 'X-Large' },
];

const COLOR_OPTIONS = [
  { label: 'أخضر', value: 'أخضر' },
  { label: 'أحمر', value: 'أحمر' },
  { label: 'أصفر', value: 'أصفر' },
  { label: 'برتقالي', value: 'برتقالي' },
  { label: 'أبيض', value: 'أبيض' },
  { label: 'بني', value: 'بني' },
];

const PACKING_METHODS = [
  { label: 'صناديق خشبية', value: 'صناديق خشبية' },
  { label: 'صناديق كرتونية', value: 'صناديق كرتونية' },
  { label: 'أكياس بلاستيكية', value: 'أكياس بلاستيكية' },
  { label: 'أكياس شبكية', value: 'أكياس شبكية' },
  { label: 'بدون تغليف', value: 'بدون تغليف' },
];

export default function CreateCropPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialFarmId = searchParams.get('farmId');
  
  const [userId, setUserId] = useState<number | null>(null);
  const [farms, setFarms] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loadingFarms, setLoadingFarms] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState(1);

  // Form fields
  const [selectedFarmId, setSelectedFarmId] = useState<string>(initialFarmId || '');
  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [variety, setVariety] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split('T')[0]);
  const [expiryDate, setExpiryDate] = useState('');
  const [qualityGrade, setQualityGrade] = useState('');
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [packingMethod, setPackingMethod] = useState('');
  const [supplyScope, setSupplyScope] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    const loadData = async () => {
      const u = await getAuthUser<any>();
      const uid = u?.userId || u?.id;
      setUserId(uid || null);

      // Load farms
      if (uid) {
        setLoadingFarms(true);
        try {
          const res = await listFarmsByUser(uid);
          const data = (res as any)?.data ?? res;
          setFarms(Array.isArray(data) ? data : []);
        } catch {
          setFarms([]);
        } finally {
          setLoadingFarms(false);
        }
      }

      // Load products
      setLoadingProducts(true);
      try {
        const res = await listProducts();
        const data = (res as any)?.data ?? res;
        setProducts(Array.isArray(data) ? data : []);
      } catch {
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };
    loadData();
  }, [isAuthenticated, navigate]);

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      const { [field]: _, ...rest } = prev;
      return rest;
    });
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!selectedFarmId) newErrors.farm = 'يرجى اختيار المزرعة';
    if (!productId) newErrors.product = 'يرجى اختيار المنتج';
    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'يرجى إدخال الاسم';
    if (!variety.trim()) newErrors.variety = 'يرجى إدخال الصنف';
    if (!quantity.trim()) newErrors.quantity = 'يرجى إدخال الكمية';
    if (!unit.trim()) newErrors.unit = 'يرجى إدخال الوحدة';
    if (!qualityGrade) newErrors.qualityGrade = 'يرجى اختيار درجة الجودة';
    if (!size) newErrors.size = 'يرجى اختيار الحجم';
    if (!color) newErrors.color = 'يرجى اختيار اللون';
    if (!packingMethod) newErrors.packingMethod = 'يرجى اختيار طريقة التعبئة';
    if (!supplyScope.trim()) newErrors.supplyScope = 'يرجى إدخال نطاق التوريد';
    setFieldErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep2()) return;

    const dto = {
      farmId: parseInt(selectedFarmId, 10),
      productId: parseInt(productId, 10),
      name: name.trim(),
      variety: variety.trim(),
      quantity: Number(quantity),
      unit,
      harvestDate: new Date(harvestDate).toISOString(),
      expiryDate: expiryDate ? new Date(expiryDate).toISOString() : undefined,
      qualityGrade,
      size,
      color,
      packingMethod,
      supplyScope: supplyScope.trim(),
      imageUrls: [],
    };

    setLoading(true);
    setError(null);
    try {
      await createCrop(dto);
      navigate('/farms');
    } catch (e: any) {
      setError(e?.message || 'فشل في إنشاء المحصول');
    } finally {
      setLoading(false);
    }
  };

  const showNoFarms = !loadingFarms && farms.length === 0;

  if (showNoFarms) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center px-4 py-20"
        >
          <div className="w-24 h-24 rounded-full bg-amber-100 flex items-center justify-center mb-6">
            <svg className="w-12 h-12 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
            لا توجد مزارع متاحة
          </h2>
          <p className="text-gray-600 text-center mb-6 max-w-md" style={{ fontFamily: 'Cairo, sans-serif' }}>
            تحتاج إلى إنشاء مزرعة قبل أن تتمكن من إضافة محصول جديد
          </p>
          <Link
            to="/farms/new"
            className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            إنشاء أول مزرعة
          </Link>
        </motion.div>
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
        className="bg-gradient-to-r from-green-600 to-emerald-600 pb-20"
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
                إضافة محصول جديد
              </h1>
              <p className="text-emerald-100 text-sm mt-1" style={{ fontFamily: 'Cairo, sans-serif' }}>
                املأ التفاصيل لإضافة محصول للمزرعة
              </p>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <motion.div 
              animate={{ scale: step === 1 ? 1.1 : 1 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full ${step === 1 ? 'bg-white text-green-700' : 'bg-white/20 text-white'}`}
            >
              <span className="w-6 h-6 rounded-full bg-current flex items-center justify-center text-xs font-bold" style={{ color: step === 1 ? '#16a34a' : 'white', backgroundColor: step === 1 ? '#dcfce7' : 'rgba(255,255,255,0.3)' }}>١</span>
              <span className="font-semibold text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>اختيار المزرعة</span>
            </motion.div>
            <div className="w-8 h-0.5 bg-white/30"></div>
            <motion.div 
              animate={{ scale: step === 2 ? 1.1 : 1 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full ${step === 2 ? 'bg-white text-green-700' : 'bg-white/20 text-white'}`}
            >
              <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ color: step === 2 ? '#16a34a' : 'white', backgroundColor: step === 2 ? '#dcfce7' : 'rgba(255,255,255,0.3)' }}>٢</span>
              <span className="font-semibold text-sm" style={{ fontFamily: 'Cairo, sans-serif' }}>تفاصيل المحصول</span>
            </motion.div>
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

          {/* Step 1: Farm & Product Selection */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {/* Farm Selection */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-bold">١</div>
                  اختر المزرعة *
                </label>
                {loadingFarms ? (
                  <div className="flex items-center gap-2 p-4">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-600"></div>
                    <span className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل المزارع...</span>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {farms.map((farm: any) => {
                      const fid = farm.farmId || farm.id || farm.farmLandId;
                      const isSelected = String(fid) === selectedFarmId;
                      return (
                        <motion.button
                          key={fid}
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => { setSelectedFarmId(String(fid)); clearFieldError('farm'); }}
                          className={`p-4 rounded-2xl border-2 text-right transition-all ${
                            isSelected
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 hover:border-green-300'
                          }`}
                        >
                          <h4 className="font-bold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>{farm.name}</h4>
                          <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                            {[farm.city, farm.governorate].filter(Boolean).join(', ')}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                )}
                {fieldErrors.farm && (
                  <p className="text-red-600 text-sm mt-2" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.farm}</p>
                )}
              </div>

              {/* Product Selection */}
              <div className="mb-6">
                <label className="flex items-center gap-2 text-gray-700 font-semibold mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">٢</div>
                  اختر المنتج *
                </label>
                {loadingProducts ? (
                  <div className="flex items-center gap-2 p-4">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                    <span className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري تحميل المنتجات...</span>
                  </div>
                ) : (
                  <select
                    value={productId}
                    onChange={(e) => { setProductId(e.target.value); clearFieldError('product'); }}
                    className={`w-full p-4 rounded-xl border ${fieldErrors.product ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    <option value="" className="text-gray-500">اختر المنتج</option>
                    {products.map((p: any) => (
                      <option key={p.productId || p.id} value={p.productId || p.id}>
                        {p.nameAr || p.nameEn || `منتج #${p.productId || p.id}`}
                      </option>
                    ))}
                  </select>
                )}
                {fieldErrors.product && (
                  <p className="text-red-600 text-sm mt-2" style={{ fontFamily: 'Cairo, sans-serif' }}>{fieldErrors.product}</p>
                )}
              </div>

              {/* Next Button */}
              <motion.button
                type="button"
                onClick={handleNext}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                التالي
              </motion.button>
            </motion.div>
          )}

          {/* Step 2: Crop Details */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="grid gap-4 md:grid-cols-2 mb-6">
                {/* Name */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>الاسم *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); clearFieldError('name'); }}
                    placeholder="اسم المحصول"
                    className={`w-full p-3 rounded-xl border ${fieldErrors.name ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  />
                </div>

                {/* Variety */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>الصنف *</label>
                  <input
                    type="text"
                    value={variety}
                    onChange={(e) => { setVariety(e.target.value); clearFieldError('variety'); }}
                    placeholder="مثال: صنف محلي"
                    className={`w-full p-3 rounded-xl border ${fieldErrors.variety ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>الكمية *</label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => { setQuantity(e.target.value); clearFieldError('quantity'); }}
                    placeholder="0"
                    className={`w-full p-3 rounded-xl border ${fieldErrors.quantity ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  />
                </div>

                {/* Unit */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>الوحدة *</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => { setUnit(e.target.value); clearFieldError('unit'); }}
                    placeholder="كجم"
                    className={`w-full p-3 rounded-xl border ${fieldErrors.unit ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  />
                </div>

                {/* Harvest Date */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>تاريخ الحصاد</label>
                  <input
                    type="date"
                    value={harvestDate}
                    onChange={(e) => setHarvestDate(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 bg-white"
                    onClick={(e) => e.currentTarget.showPicker()}
                  />
                </div>

                {/* Expiry Date */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>تاريخ الانتهاء</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 bg-white"
                    onClick={(e) => e.currentTarget.showPicker()}
                  />
                </div>

                {/* Quality Grade */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>درجة الجودة *</label>
                  <select
                    value={qualityGrade}
                    onChange={(e) => { setQualityGrade(e.target.value); clearFieldError('qualityGrade'); }}
                    className={`w-full p-3 rounded-xl border ${fieldErrors.qualityGrade ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    <option value="" className="text-gray-500">اختر درجة الجودة</option>
                    {QUALITY_GRADES.map((q) => (
                      <option key={q.value} value={q.value}>{q.label}</option>
                    ))}
                  </select>
                </div>

                {/* Size */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>الحجم *</label>
                  <select
                    value={size}
                    onChange={(e) => { setSize(e.target.value); clearFieldError('size'); }}
                    className={`w-full p-3 rounded-xl border ${fieldErrors.size ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    <option value="" className="text-gray-500">اختر الحجم</option>
                    {SIZE_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                {/* Color */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>اللون *</label>
                  <select
                    value={color}
                    onChange={(e) => { setColor(e.target.value); clearFieldError('color'); }}
                    className={`w-full p-3 rounded-xl border ${fieldErrors.color ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    <option value="" className="text-gray-500">اختر اللون</option>
                    {COLOR_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                {/* Packing Method */}
                <div>
                  <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>طريقة التعبئة *</label>
                  <select
                    value={packingMethod}
                    onChange={(e) => { setPackingMethod(e.target.value); clearFieldError('packingMethod'); }}
                    className={`w-full p-3 rounded-xl border ${fieldErrors.packingMethod ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    <option value="" className="text-gray-500">اختر طريقة التعبئة</option>
                    {PACKING_METHODS.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Supply Scope */}
              <div className="mb-6">
                <label className="text-gray-700 font-semibold mb-2 block text-right" style={{ fontFamily: 'Cairo, sans-serif' }}>نطاق التوريد *</label>
                <input
                  type="text"
                  value={supplyScope}
                  onChange={(e) => { setSupplyScope(e.target.value); clearFieldError('supplyScope'); }}
                  placeholder="مثال: محلي"
                    className={`w-full p-3 rounded-xl border ${fieldErrors.supplyScope ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-green-500 text-right text-gray-900 bg-white`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all"
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  السابق
                </button>
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className={`flex-1 py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 ${
                    loading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-xl text-white'
                  }`}
                  style={{ fontFamily: 'Cairo, sans-serif' }}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      جاري الإنشاء...
                    </>
                  ) : (
                    'إضافة المحصول'
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </form>
      </motion.div>
    </div>
  );
}


