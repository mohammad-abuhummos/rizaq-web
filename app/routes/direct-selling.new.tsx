import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Header } from '~/components/Header';
import { listFarmsByUser } from '~/lib/services/farm';
import { getCropsByFarm } from '~/lib/services/crop';
import { createDirectListing } from '~/lib/services/direct';
import { getAuthUser } from '~/lib/storage/auth-storage';

const UNITS = [
    { label: 'كيلوغرام (كجم)', value: 'kg' },
    { label: 'طن', value: 'ton' },
    { label: 'صندوق', value: 'box' },
    { label: 'كيس', value: 'bag' },
    { label: 'قطعة', value: 'piece' },
    { label: 'حزمة', value: 'bundle' },
    { label: 'ليتر', value: 'liter' },
];

type FieldKey = 'farm' | 'crop' | 'unit' | 'unitPrice' | 'availableQty' | 'minOrderQty';

const REQUIRED_FIELD_MESSAGE = 'هذا الحقل مطلوب';
const NUMERIC_VALUE_MESSAGE = 'يرجى إدخال قيمة رقمية صالحة';

export default function CreateDirectListing() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const createdFarmId = searchParams.get('createdFarmId');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
    const [userId, setUserId] = useState<number | null>(null);

    // Data
    const [farms, setFarms] = useState<any[]>([]);
    const [crops, setCrops] = useState<any[]>([]);
    const [loadingFarms, setLoadingFarms] = useState(true);
    const [loadingCrops, setLoadingCrops] = useState(false);

    // Form
    const [selectedFarmId, setSelectedFarmId] = useState<string>('');
    const [selectedCropId, setSelectedCropId] = useState<string>('');
    const [title, setTitle] = useState('');
    const [unit, setUnit] = useState('');
    const [unitPrice, setUnitPrice] = useState('');
    const [availableQty, setAvailableQty] = useState('');
    const [minOrderQty, setMinOrderQty] = useState('');
    const [maxOrderQty, setMaxOrderQty] = useState('');
    const [location, setLocation] = useState('');

    // Animation step
    const [currentStep, setCurrentStep] = useState(1);

    // Selected objects
    const selectedFarm = useMemo(() => {
        if (!selectedFarmId) return null;
        return farms.find((f: any) => String(f?.farmLandId || f?.id || f?.farmId) === selectedFarmId) || null;
    }, [farms, selectedFarmId]);

    const selectedCrop = useMemo(() => {
        if (!selectedCropId) return null;
        return crops.find((c: any) => String(c?.cropId || c?.id) === selectedCropId) || null;
    }, [crops, selectedCropId]);

    // Clear field error helper
    const clearFieldError = (field: FieldKey) => {
        setFieldErrors((prev) => {
            if (!prev || !prev[field]) return prev;
            const { [field]: _removed, ...rest } = prev;
            return rest;
        });
    };

    // Load user and farms
    useEffect(() => {
        const loadData = async () => {
            const auth = getAuthUser<any>();
            if (auth?.userId || auth?.id) {
                const uid = Number(auth.userId || auth.id);
                setUserId(uid);
                
                setLoadingFarms(true);
                try {
                    const res = await listFarmsByUser(uid);
                    const data = (res as any)?.data || res;
                    if (Array.isArray(data)) {
                        setFarms(data);
                        // Auto-select farm if returning from crop creation
                        if (createdFarmId) {
                            const found = data.find((f: any) => String(f.farmLandId || f.id || f.farmId) === String(createdFarmId));
                            if (found) setSelectedFarmId(String(found.farmLandId || found.id || found.farmId));
                        }
                    }
                } catch (err: any) {
                    setError(err.message);
                } finally {
                    setLoadingFarms(false);
                }
            } else {
                alert('يرجى تسجيل الدخول');
                navigate('/login');
            }
        };
        loadData();
    }, [createdFarmId, navigate]);

    // Load crops when farm changes
    useEffect(() => {
        if (!selectedFarmId) {
            setCrops([]);
            return;
        }
        setLoadingCrops(true);
        getCropsByFarm(Number(selectedFarmId))
            .then((res: any) => {
                const data = res.data || res;
                if (Array.isArray(data)) setCrops(data);
            })
            .catch(() => setCrops([]))
            .finally(() => setLoadingCrops(false));
    }, [selectedFarmId]);

    // Update step based on selections
    useEffect(() => {
        if (selectedCropId) setCurrentStep(3);
        else if (selectedFarmId) setCurrentStep(2);
        else setCurrentStep(1);
    }, [selectedFarmId, selectedCropId]);

    const validateFields = (): boolean => {
        const newErrors: Partial<Record<FieldKey, string>> = {};

        if (!selectedFarmId) newErrors.farm = REQUIRED_FIELD_MESSAGE;
        if (!selectedCropId) newErrors.crop = REQUIRED_FIELD_MESSAGE;
        if (!unit) newErrors.unit = REQUIRED_FIELD_MESSAGE;

        if (!unitPrice.trim()) {
            newErrors.unitPrice = REQUIRED_FIELD_MESSAGE;
        } else if (Number.isNaN(Number(unitPrice)) || Number(unitPrice) <= 0) {
            newErrors.unitPrice = NUMERIC_VALUE_MESSAGE;
        }

        if (!availableQty.trim()) {
            newErrors.availableQty = REQUIRED_FIELD_MESSAGE;
        } else if (Number.isNaN(Number(availableQty)) || Number(availableQty) <= 0) {
            newErrors.availableQty = NUMERIC_VALUE_MESSAGE;
        }

        if (!minOrderQty.trim()) {
            newErrors.minOrderQty = REQUIRED_FIELD_MESSAGE;
        } else if (Number.isNaN(Number(minOrderQty)) || Number(minOrderQty) <= 0) {
            newErrors.minOrderQty = NUMERIC_VALUE_MESSAGE;
        }

        setFieldErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) return;

        if (!validateFields()) return;

        setLoading(true);
        setError(null);
        try {
            const dto = {
                sellerUserId: userId,
                title: title || undefined,
                cropId: Number(selectedCropId),
                cropName: selectedCrop?.name || selectedCrop?.product?.nameAr || selectedCrop?.product?.nameEn,
                unit,
                unitPrice: Number(unitPrice),
                availableQty: Number(availableQty),
                minOrderQty: Number(minOrderQty),
                maxOrderQty: maxOrderQty ? Number(maxOrderQty) : undefined,
                location: location || undefined,
            };

            await createDirectListing(dto);
            navigate('/direct-selling');
        } catch (e: any) {
            setError(e.message || 'فشل الإنشاء');
        } finally {
            setLoading(false);
        }
    };

    const showNoFarmsScreen = !loadingFarms && farms.length === 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-rose-950 to-slate-900 pb-20">
            <Header />
            
            <div className="w-full max-w-4xl mx-auto px-4 py-8">
                {/* Animated Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-600 via-pink-500 to-fuchsia-600 shadow-2xl p-8 mb-8">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIwOSAxLjc5MS00IDQtNHM0IDEuNzkxIDQgNC0xLjc5MSA0LTQgNC00LTEuNzkxLTQtNHptLTIwIDBjMC0yLjIwOSAxLjc5MS00IDQtNHM0IDEuNzkxIDQgNC0xLjc5MSA0LTQgNC00LTEuNzkxLTQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
                    <div className="relative text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-4 animate-pulse">
                            <span className="text-4xl">🛒</span>
                        </div>
                        <h1 className="text-4xl font-black text-white mb-2 tracking-tight">إنشاء عرض بيع مباشر</h1>
                        <p className="text-rose-100 text-lg font-medium">اختر محصولك واملأ التفاصيل</p>
                        
                        {/* Progress Steps */}
                        <div className="flex justify-center gap-3 mt-6">
                            {[1, 2, 3].map((step) => (
                                <div key={step} className={`flex items-center ${step < 3 ? 'gap-3' : ''}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                                        currentStep >= step 
                                            ? 'bg-white text-rose-600 shadow-lg scale-110' 
                                            : 'bg-white/20 text-white/60'
                                    }`}>
                                        {step === 1 ? '🌾' : step === 2 ? '📦' : '💰'}
                                    </div>
                                    {step < 3 && (
                                        <div className={`w-12 h-1 rounded transition-all duration-500 ${
                                            currentStep > step ? 'bg-white' : 'bg-white/20'
                                        }`}></div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Error Toast */}
                {error && (
                    <div className="fixed bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 animate-slide-up">
                        <div className="bg-red-50 border-2 border-red-200 text-red-700 px-6 py-4 rounded-2xl flex items-start gap-3 shadow-2xl">
                            <span className="flex-1 font-medium">{error}</span>
                            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">✕</button>
                        </div>
                    </div>
                )}

                {/* No Farms Screen */}
                {showNoFarmsScreen && (
                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-12 text-center border border-white/20">
                        <div className="max-w-md mx-auto">
                            <div className="w-28 h-28 bg-gradient-to-br from-amber-100 to-yellow-200 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
                                <span className="text-5xl">🌱</span>
                            </div>
                            <h2 className="text-3xl font-black text-gray-900 mb-4">لا توجد مزارع متاحة</h2>
                            <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                                تحتاج إلى إنشاء مزرعة قبل أن تتمكن من إنشاء عرض بيع مباشر.
                            </p>
                            <button
                                onClick={() => navigate('/farms/new')}
                                className="px-10 py-5 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-2xl font-bold text-lg hover:from-rose-600 hover:to-pink-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
                            >
                                🌾 إنشاء أول مزرعة
                            </button>
                        </div>
                    </div>
                )}

                {/* Main Form */}
                {!showNoFarmsScreen && (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Loading */}
                        {loadingFarms && (
                            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-12 border border-white/20">
                                <div className="flex flex-col items-center justify-center">
                                    <div className="relative">
                                        <div className="w-16 h-16 border-4 border-rose-200 rounded-full animate-spin border-t-rose-600"></div>
                                    </div>
                                    <span className="mt-4 text-gray-600 font-medium">جاري تحميل المزارع...</span>
                                </div>
                            </div>
                        )}

                        {!loadingFarms && (
                            <>
                                {/* Step 1: Farm Selection */}
                                <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-rose-500/10">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                            ١
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900">اختر المزرعة</h2>
                                            <p className="text-gray-500 text-sm">حدد المزرعة التي تريد عرض المحصول منها</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {farms.map(f => {
                                            const fid = f?.farmLandId || f?.id || f?.farmId;
                                            return (
                                                <button
                                                    type="button"
                                                    key={fid}
                                                    onClick={() => {
                                                        setSelectedFarmId(String(fid));
                                                        setSelectedCropId('');
                                                        clearFieldError('farm');
                                                        clearFieldError('crop');
                                                    }}
                                                    className={`w-full p-4 rounded-2xl border-2 text-right font-bold transition-all ${
                                                        String(fid) === selectedFarmId 
                                                            ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-lg' 
                                                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-rose-300'
                                                    }`}
                                                >
                                                    {f.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {fieldErrors.farm && (
                                        <p className="text-red-600 text-sm mt-4 font-medium">⚠️ {fieldErrors.farm}</p>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => navigate('/farms/new')}
                                        className="w-full py-4 mt-4 border-2 border-dashed border-rose-300 rounded-2xl text-rose-600 font-bold hover:bg-rose-50 transition-all"
                                    >
                                        + إنشاء مزرعة جديدة
                                    </button>
                                </div>

                                {/* Step 2: Crop Selection */}
                                {selectedFarm && (
                                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-fuchsia-500/10 animate-fade-in">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                ٢
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-gray-900">اختر المحصول</h2>
                                                <p className="text-gray-500 text-sm">حدد المحصول الذي تريد بيعه</p>
                                            </div>
                                        </div>

                                        {loadingCrops ? (
                                            <div className="flex items-center justify-center py-8">
                                                <div className="w-10 h-10 border-3 border-fuchsia-200 rounded-full animate-spin border-t-fuchsia-600"></div>
                                                <span className="mr-4 text-gray-600 font-medium">جاري تحميل المحاصيل...</span>
                                            </div>
                                        ) : crops.length === 0 ? (
                                            <div className="text-center py-8">
                                                <p className="text-gray-600 mb-4">لا توجد محاصيل في هذه المزرعة</p>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/crops/new?farmId=${selectedFarmId}`)}
                                                    className="px-8 py-3 bg-fuchsia-600 text-white rounded-xl font-bold hover:bg-fuchsia-700 transition-all"
                                                >
                                                    إنشاء محصول
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {crops.map(c => {
                                                    const cid = c?.cropId || c?.id;
                                                    return (
                                                        <button
                                                            type="button"
                                                            key={cid}
                                                            onClick={() => {
                                                                setSelectedCropId(String(cid));
                                                                clearFieldError('crop');
                                                            }}
                                                            className={`w-full p-4 rounded-2xl border-2 text-right font-bold transition-all ${
                                                                String(cid) === selectedCropId 
                                                                    ? 'bg-fuchsia-50 border-fuchsia-500 text-fuchsia-700 shadow-lg' 
                                                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-fuchsia-300'
                                                            }`}
                                                        >
                                                            <span>{c.name || c.product?.nameAr}</span>
                                                            <span className="text-gray-500 text-sm mr-2">({c.quantity} {c.unit})</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                        {fieldErrors.crop && (
                                            <p className="text-red-600 text-sm mt-4 font-medium">⚠️ {fieldErrors.crop}</p>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => navigate(`/crops/new?farmId=${selectedFarmId}`)}
                                            className="w-full py-4 mt-4 border-2 border-dashed border-fuchsia-300 rounded-2xl text-fuchsia-600 font-bold hover:bg-fuchsia-50 transition-all"
                                        >
                                            + إنشاء محصول جديد
                                        </button>
                                    </div>
                                )}

                                {/* Step 3: Details */}
                                {selectedCrop && (
                                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-amber-500/10 animate-fade-in">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                ٣
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-gray-900">تفاصيل العرض</h2>
                                                <p className="text-gray-500 text-sm">أدخل معلومات التسعير والكمية</p>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            {/* Selected Crop Display */}
                                            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200">
                                                <p className="text-sm text-amber-700 font-medium">المحصول المحدد:</p>
                                                <p className="text-lg font-bold text-amber-900">
                                                    {selectedCrop?.name || selectedCrop?.product?.nameAr || selectedCrop?.product?.nameEn}
                                                </p>
                                            </div>

                                            {/* Title */}
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">العنوان (اختياري)</label>
                                                <input 
                                                    type="text" 
                                                    value={title}
                                                    onChange={(e) => setTitle(e.target.value)}
                                                    placeholder="مثال: طماطم طازجة درجة أولى"
                                                    className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-100 transition-all text-lg text-gray-900 bg-white"
                                                />
                                            </div>

                                            {/* Unit & Price */}
                                            <div className="grid md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                                        الوحدة <span className="text-red-500">*</span>
                                                    </label>
                                                    <select 
                                                        value={unit}
                                                        onChange={(e) => {
                                                            setUnit(e.target.value);
                                                            clearFieldError('unit');
                                                        }}
                                                        required
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-amber-100 text-lg text-gray-900 bg-white ${
                                                            fieldErrors.unit ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-amber-500'
                                                        }`}
                                                    >
                                                        <option value="">اختر الوحدة...</option>
                                                        {UNITS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                                                    </select>
                                                    {fieldErrors.unit && (
                                                        <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.unit}</p>
                                                    )}
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                                        السعر للوحدة (ل.س) <span className="text-red-500">*</span>
                                                    </label>
                                                    <input 
                                                        type="number" 
                                                        value={unitPrice}
                                                        onChange={(e) => {
                                                            setUnitPrice(e.target.value);
                                                            clearFieldError('unitPrice');
                                                        }}
                                                        required
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-amber-100 text-lg text-gray-900 bg-white ${
                                                            fieldErrors.unitPrice ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-amber-500'
                                                        }`}
                                                    />
                                                    {fieldErrors.unitPrice && (
                                                        <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.unitPrice}</p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Quantities */}
                                            <div className="grid md:grid-cols-3 gap-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                                        الكمية المتاحة <span className="text-red-500">*</span>
                                                    </label>
                                                    <input 
                                                        type="number" 
                                                        value={availableQty}
                                                        onChange={(e) => {
                                                            setAvailableQty(e.target.value);
                                                            clearFieldError('availableQty');
                                                        }}
                                                        required
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-amber-100 text-lg text-gray-900 bg-white ${
                                                            fieldErrors.availableQty ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-amber-500'
                                                        }`}
                                                    />
                                                    {fieldErrors.availableQty && (
                                                        <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.availableQty}</p>
                                                    )}
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                                        أقل طلب <span className="text-red-500">*</span>
                                                    </label>
                                                    <input 
                                                        type="number" 
                                                        value={minOrderQty}
                                                        onChange={(e) => {
                                                            setMinOrderQty(e.target.value);
                                                            clearFieldError('minOrderQty');
                                                        }}
                                                        required
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-amber-100 text-lg text-gray-900 bg-white ${
                                                            fieldErrors.minOrderQty ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-amber-500'
                                                        }`}
                                                    />
                                                    {fieldErrors.minOrderQty && (
                                                        <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.minOrderQty}</p>
                                                    )}
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">أقصى طلب</label>
                                                    <input 
                                                        type="number" 
                                                        value={maxOrderQty}
                                                        onChange={(e) => setMaxOrderQty(e.target.value)}
                                                        placeholder="اختياري"
                                                        className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-100 transition-all text-lg text-gray-900 bg-white"
                                                    />
                                                </div>
                                            </div>

                                            {/* Location */}
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">الموقع (اختياري)</label>
                                                <input 
                                                    type="text" 
                                                    value={location}
                                                    onChange={(e) => setLocation(e.target.value)}
                                                    placeholder="مثال: دمشق"
                                                    className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-100 transition-all text-lg text-gray-900 bg-white"
                                                />
                                            </div>

                                            {/* Price Summary */}
                                            {unitPrice && availableQty && (
                                                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
                                                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                                        <span className="text-2xl">💰</span> ملخص العرض
                                                    </h3>
                                                    <div className="space-y-3">
                                                        <div className="flex justify-between items-center py-2 border-b border-white/10">
                                                            <span className="text-slate-400">سعر الوحدة</span>
                                                            <span className="font-bold text-amber-400">{Number(unitPrice).toLocaleString()} ل.س</span>
                                                        </div>
                                                        <div className="flex justify-between items-center py-2 border-b border-white/10">
                                                            <span className="text-slate-400">الكمية المتاحة</span>
                                                            <span className="font-bold text-emerald-400">{availableQty} {UNITS.find(u => u.value === unit)?.label || unit}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center py-2">
                                                            <span className="text-slate-400">القيمة الإجمالية</span>
                                                            <span className="font-bold text-xl text-rose-400">
                                                                {(Number(unitPrice) * Number(availableQty)).toLocaleString()} ل.س
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Submit Button */}
                                {selectedCrop && (
                                    <button 
                                        type="submit" 
                                        disabled={loading}
                                        className={`w-full py-6 rounded-2xl text-white font-black text-xl shadow-2xl transition-all transform ${
                                            loading 
                                                ? 'bg-gray-400 cursor-not-allowed' 
                                                : 'bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 hover:from-rose-600 hover:via-pink-600 hover:to-fuchsia-600 hover:shadow-rose-500/30 hover:scale-[1.02] hover:-translate-y-1 active:scale-[0.98]'
                                        }`}
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-3">
                                                <div className="w-7 h-7 border-3 border-white/30 rounded-full animate-spin border-t-white"></div>
                                                جاري نشر العرض...
                                            </span>
                                        ) : (
                                            <span className="flex items-center justify-center gap-3">
                                                <span className="text-2xl">🛒</span>
                                                نشر العرض
                                            </span>
                                        )}
                                    </button>
                                )}
                            </>
                        )}
                    </form>
                )}
            </div>

            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes slide-up {
                    from { opacity: 0; transform: translateY(100%); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.5s ease-out forwards;
                }
                .animate-slide-up {
                    animation: slide-up 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
}
