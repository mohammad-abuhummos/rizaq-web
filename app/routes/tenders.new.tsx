import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { listFarmsByUser } from '~/lib/services/farm';
import { getCropsByFarm } from '~/lib/services/crop';
import { listProducts } from '~/lib/services/product';
import { createTender } from '~/lib/services/tender';
import { getAuthUser } from '~/lib/storage/auth-storage';

// Format date for datetime-local input
const formatDateForInput = (date: Date): string => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// Format date for display in Arabic
const formatDateTimeArabic = (date: Date | null): string => {
    if (!date) return 'غير محدد';
    return date.toLocaleString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

type FieldKey = 'product' | 'farm' | 'crop' | 'title' | 'quantity' | 'unit' | 'deliveryLocation' | 'deliveryFrom' | 'deliveryTo' | 'startTime' | 'endTime';

const REQUIRED_FIELD_MESSAGE = 'هذا الحقل مطلوب';
const END_TIME_AFTER_START_MESSAGE = 'يجب أن يكون وقت النهاية بعد وقت البداية';
const DELIVERY_TO_AFTER_FROM_MESSAGE = 'يجب أن يكون تاريخ التسليم إلى بعد تاريخ التسليم من';

export default function CreateTender() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
    const [userId, setUserId] = useState<number | null>(null);

    // Data
    const [products, setProducts] = useState<any[]>([]);
    const [farms, setFarms] = useState<any[]>([]);
    const [crops, setCrops] = useState<any[]>([]);
    const [loadingFarms, setLoadingFarms] = useState(true);
    const [loadingCrops, setLoadingCrops] = useState(false);
    const [loadingProducts, setLoadingProducts] = useState(true);

    // Form
    const [selectedProductId, setSelectedProductId] = useState<string>('');
    const [selectedFarmId, setSelectedFarmId] = useState<string>('');
    const [selectedCropId, setSelectedCropId] = useState<string>('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [quantity, setQuantity] = useState('');
    const [unit, setUnit] = useState('');
    const [maxBudget, setMaxBudget] = useState('');
    const [deliveryLocation, setDeliveryLocation] = useState('');

    // Dates using Date objects
    const initialDates = useMemo(() => {
        const now = new Date();
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        return { now, tomorrow };
    }, []);

    const [deliveryFrom, setDeliveryFrom] = useState<Date>(initialDates.now);
    const [deliveryTo, setDeliveryTo] = useState<Date>(initialDates.tomorrow);
    const [startTime, setStartTime] = useState<Date>(initialDates.now);
    const [endTime, setEndTime] = useState<Date>(initialDates.tomorrow);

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

    const selectedProduct = useMemo(() => {
        if (!selectedProductId) return null;
        return products.find((p: any) => String(p?.productId) === selectedProductId) || null;
    }, [products, selectedProductId]);

    // Clear field error helper
    const clearFieldError = (field: FieldKey) => {
        setFieldErrors((prev) => {
            if (!prev || !prev[field]) return prev;
            const { [field]: _removed, ...rest } = prev;
            return rest;
        });
    };

    // Load user and initial data
    useEffect(() => {
        const loadData = async () => {
            const auth = getAuthUser<any>();
            if (auth?.userId || auth?.id) {
                const uid = Number(auth.userId || auth.id);
                setUserId(uid);
                
                // Load Farms
                setLoadingFarms(true);
                try {
                    const res = await listFarmsByUser(uid);
                    const data = (res as any)?.data || res;
                    if (Array.isArray(data)) setFarms(data);
                } catch (e) {
                    console.error(e);
                } finally {
                    setLoadingFarms(false);
                }
            } else {
                alert('يرجى تسجيل الدخول');
                navigate('/login');
            }

            // Load Products
            setLoadingProducts(true);
            try {
                const prodRes = await listProducts();
                const data = (prodRes as any)?.data || prodRes;
                if (Array.isArray(data)) setProducts(data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoadingProducts(false);
            }
        };
        loadData();
    }, [navigate]);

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
        if (selectedCropId) setCurrentStep(4);
        else if (selectedFarmId) setCurrentStep(3);
        else if (selectedProductId) setCurrentStep(2);
        else setCurrentStep(1);
    }, [selectedProductId, selectedFarmId, selectedCropId]);

    const validateFields = (): boolean => {
        const newErrors: Partial<Record<FieldKey, string>> = {};

        if (!selectedProductId) newErrors.product = REQUIRED_FIELD_MESSAGE;
        if (!selectedFarmId) newErrors.farm = REQUIRED_FIELD_MESSAGE;
        if (!selectedCropId) newErrors.crop = REQUIRED_FIELD_MESSAGE;
        if (!quantity.trim()) newErrors.quantity = REQUIRED_FIELD_MESSAGE;
        if (!unit.trim()) newErrors.unit = REQUIRED_FIELD_MESSAGE;

        if (deliveryTo <= deliveryFrom) {
            newErrors.deliveryTo = DELIVERY_TO_AFTER_FROM_MESSAGE;
        }

        if (endTime <= startTime) {
            newErrors.endTime = END_TIME_AFTER_START_MESSAGE;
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
                title: title || undefined,
                description: description || undefined,
                quantity: Number(quantity),
                unit,
                maxBudget: maxBudget ? Number(maxBudget) : undefined,
                productId: Number(selectedProductId),
                cropId: Number(selectedCropId),
                cropName: selectedCrop?.name || selectedCrop?.product?.nameAr,
                deliveryLocation: deliveryLocation || undefined,
                deliveryFrom: deliveryFrom.toISOString(),
                deliveryTo: deliveryTo.toISOString(),
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
            };

            await createTender(userId, dto);
            navigate('/tenders');
        } catch (e: any) {
            setError(e.message || 'فشل الإنشاء');
        } finally {
            setLoading(false);
        }
    };

    // Date change handlers with validation
    const handleDeliveryFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDate = new Date(e.target.value);
        setDeliveryFrom(newDate);
        if (deliveryTo <= newDate) {
            setFieldErrors(prev => ({ ...prev, deliveryTo: DELIVERY_TO_AFTER_FROM_MESSAGE }));
        } else {
            clearFieldError('deliveryTo');
        }
    };

    const handleDeliveryToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDate = new Date(e.target.value);
        setDeliveryTo(newDate);
        if (newDate <= deliveryFrom) {
            setFieldErrors(prev => ({ ...prev, deliveryTo: DELIVERY_TO_AFTER_FROM_MESSAGE }));
        } else {
            clearFieldError('deliveryTo');
        }
    };

    const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDate = new Date(e.target.value);
        setStartTime(newDate);
        if (endTime <= newDate) {
            setFieldErrors(prev => ({ ...prev, endTime: END_TIME_AFTER_START_MESSAGE }));
        } else {
            clearFieldError('endTime');
        }
    };

    const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDate = new Date(e.target.value);
        setEndTime(newDate);
        if (newDate <= startTime) {
            setFieldErrors(prev => ({ ...prev, endTime: END_TIME_AFTER_START_MESSAGE }));
        } else {
            clearFieldError('endTime');
        }
    };

    const showNoFarmsScreen = !loadingFarms && farms.length === 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900 pb-20">
            <Header />
            
            <div className="w-full max-w-4xl mx-auto px-4 py-8">
                {/* Animated Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-600 shadow-2xl p-8 mb-8">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIwOSAxLjc5MS00IDQtNHM0IDEuNzkxIDQgNC0xLjc5MSA0LTQgNC00LTEuNzkxLTQtNHptLTIwIDBjMC0yLjIwOSAxLjc5MS00IDQtNHM0IDEuNzkxIDQgNC0xLjc5MSA0LTQgNC00LTEuNzkxLTQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
                    <div className="relative text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-4 animate-pulse">
                            <span className="text-4xl">📋</span>
                        </div>
                        <h1 className="text-4xl font-black text-white mb-2 tracking-tight">إنشاء مناقصة جديدة</h1>
                        <p className="text-cyan-100 text-lg font-medium">اختر المنتج والمحصول وأكمل التفاصيل</p>
                        
                        {/* Progress Steps */}
                        <div className="flex justify-center gap-3 mt-6">
                            {[1, 2, 3, 4].map((step) => (
                                <div key={step} className={`flex items-center ${step < 4 ? 'gap-3' : ''}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                                        currentStep >= step 
                                            ? 'bg-white text-cyan-600 shadow-lg scale-110' 
                                            : 'bg-white/20 text-white/60'
                                    }`}>
                                        {step === 1 ? '🏷️' : step === 2 ? '🌾' : step === 3 ? '📦' : '📝'}
                                    </div>
                                    {step < 4 && (
                                        <div className={`w-8 h-1 rounded transition-all duration-500 ${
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
                                تحتاج إلى إنشاء مزرعة قبل أن تتمكن من إنشاء مناقصة.
                            </p>
                            <button
                                onClick={() => navigate('/farms/new')}
                                className="px-10 py-5 bg-gradient-to-r from-cyan-500 to-teal-600 text-white rounded-2xl font-bold text-lg hover:from-cyan-600 hover:to-teal-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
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
                        {(loadingFarms || loadingProducts) && (
                            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-12 border border-white/20">
                                <div className="flex flex-col items-center justify-center">
                                    <div className="relative">
                                        <div className="w-16 h-16 border-4 border-cyan-200 rounded-full animate-spin border-t-cyan-600"></div>
                                    </div>
                                    <span className="mt-4 text-gray-600 font-medium">جاري التحميل...</span>
                                </div>
                            </div>
                        )}

                        {!loadingFarms && !loadingProducts && (
                            <>
                                {/* Step 1: Product Selection */}
                                <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-cyan-500/10">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-teal-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                            ١
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900">اختر المنتج المطلوب</h2>
                                            <p className="text-gray-500 text-sm">حدد نوع المنتج الذي تبحث عنه</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-60 overflow-y-auto">
                                        {products.map(p => (
                                            <button
                                                type="button"
                                                key={p.productId}
                                                onClick={() => {
                                                    setSelectedProductId(String(p.productId));
                                                    clearFieldError('product');
                                                }}
                                                className={`p-4 rounded-2xl border-2 text-center font-bold transition-all ${
                                                    String(p.productId) === selectedProductId 
                                                        ? 'bg-cyan-50 border-cyan-500 text-cyan-700 shadow-lg scale-105' 
                                                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-cyan-300'
                                                }`}
                                            >
                                                {p.nameAr || p.nameEn}
                                            </button>
                                        ))}
                                    </div>
                                    {fieldErrors.product && (
                                        <p className="text-red-600 text-sm mt-4 font-medium">⚠️ {fieldErrors.product}</p>
                                    )}
                                </div>

                                {/* Step 2: Farm Selection */}
                                {selectedProductId && (
                                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-emerald-500/10 animate-fade-in">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                ٢
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-gray-900">اختر المزرعة</h2>
                                                <p className="text-gray-500 text-sm">حدد المزرعة المصدر</p>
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
                                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-lg' 
                                                                : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-emerald-300'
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
                                            className="w-full py-4 mt-4 border-2 border-dashed border-emerald-300 rounded-2xl text-emerald-600 font-bold hover:bg-emerald-50 transition-all"
                                        >
                                            + إنشاء مزرعة جديدة
                                        </button>
                                    </div>
                                )}

                                {/* Step 3: Crop Selection */}
                                {selectedFarm && (
                                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-blue-500/10 animate-fade-in">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                ٣
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-gray-900">اختر المحصول</h2>
                                                <p className="text-gray-500 text-sm">حدد المحصول من المزرعة المختارة</p>
                                            </div>
                                        </div>

                                        {loadingCrops ? (
                                            <div className="flex items-center justify-center py-8">
                                                <div className="w-10 h-10 border-3 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
                                                <span className="mr-4 text-gray-600 font-medium">جاري تحميل المحاصيل...</span>
                                            </div>
                                        ) : crops.length === 0 ? (
                                            <div className="text-center py-8">
                                                <p className="text-gray-600 mb-4">لا توجد محاصيل في هذه المزرعة</p>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/crops/new?farmId=${selectedFarmId}`)}
                                                    className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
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
                                                                    ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-lg' 
                                                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-blue-300'
                                                            }`}
                                                        >
                                                            {c.name || c.product?.nameAr}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                        {fieldErrors.crop && (
                                            <p className="text-red-600 text-sm mt-4 font-medium">⚠️ {fieldErrors.crop}</p>
                                        )}
                                    </div>
                                )}

                                {/* Step 4: Details */}
                                {selectedCrop && (
                                    <>
                                        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-orange-500/10 animate-fade-in">
                                            <div className="flex items-center gap-4 mb-8">
                                                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                    ٤
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-black text-gray-900">تفاصيل المناقصة</h2>
                                                    <p className="text-gray-500 text-sm">أدخل معلومات المناقصة</p>
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                {/* Title */}
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">عنوان المناقصة</label>
                                                    <input 
                                                        type="text" 
                                                        value={title}
                                                        onChange={(e) => setTitle(e.target.value)}
                                                        placeholder="مثال: طلب شراء طماطم"
                                                        className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all text-lg text-gray-900 bg-white"
                                                    />
                                                </div>

                                                {/* Description */}
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">الوصف</label>
                                                    <textarea 
                                                        value={description}
                                                        onChange={(e) => setDescription(e.target.value)}
                                                        rows={3}
                                                        placeholder="اكتب وصفاً تفصيلياً..."
                                                        className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all resize-none text-lg text-gray-900 bg-white"
                                                    />
                                                </div>

                                                {/* Quantity & Unit */}
                                                <div className="grid md:grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                                            الكمية <span className="text-red-500">*</span>
                                                        </label>
                                                        <input 
                                                            type="number" 
                                                            value={quantity}
                                                            onChange={(e) => {
                                                                setQuantity(e.target.value);
                                                                clearFieldError('quantity');
                                                            }}
                                                            required
                                                            className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-orange-100 text-lg text-gray-900 bg-white ${
                                                                fieldErrors.quantity ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-orange-500'
                                                            }`}
                                                        />
                                                        {fieldErrors.quantity && (
                                                            <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.quantity}</p>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                                            الوحدة <span className="text-red-500">*</span>
                                                        </label>
                                                        <input 
                                                            type="text" 
                                                            value={unit}
                                                            onChange={(e) => {
                                                                setUnit(e.target.value);
                                                                clearFieldError('unit');
                                                            }}
                                                            placeholder="طن، كغ..."
                                                            required
                                                            className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-orange-100 text-lg text-gray-900 bg-white ${
                                                                fieldErrors.unit ? 'border-red-300 bg-red-50' : 'border-gray-200 focus:border-orange-500'
                                                            }`}
                                                        />
                                                        {fieldErrors.unit && (
                                                            <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.unit}</p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Budget & Location */}
                                                <div className="grid md:grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-2">الميزانية القصوى (ل.س)</label>
                                                        <input 
                                                            type="number" 
                                                            value={maxBudget}
                                                            onChange={(e) => setMaxBudget(e.target.value)}
                                                            placeholder="اختياري"
                                                            className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all text-lg text-gray-900 bg-white"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-2">موقع التسليم</label>
                                                        <input 
                                                            type="text" 
                                                            value={deliveryLocation}
                                                            onChange={(e) => setDeliveryLocation(e.target.value)}
                                                            placeholder="اختياري"
                                                            className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all text-lg text-gray-900 bg-white"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Step 5: Timing */}
                                        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-purple-500/10 animate-fade-in">
                                            <div className="flex items-center gap-4 mb-8">
                                                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-violet-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                    ٥
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-black text-gray-900">التواريخ والتوقيت</h2>
                                                    <p className="text-gray-500 text-sm">حدد مواعيد التسليم والمناقصة</p>
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                {/* Delivery Dates */}
                                                <div className="bg-gradient-to-r from-purple-50 to-violet-50 rounded-2xl p-6 border border-purple-100">
                                                    <h3 className="text-lg font-bold text-purple-800 mb-4">📦 فترة التسليم</h3>
                                                    <div className="grid md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="block text-sm font-bold text-gray-700 mb-2">التسليم من</label>
                                                            <input 
                                                                type="datetime-local" 
                                                                value={formatDateForInput(deliveryFrom)}
                                                                onChange={handleDeliveryFromChange}
                                                                onClick={(e) => e.currentTarget.showPicker()}
                                                                className="w-full p-4 rounded-xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all cursor-pointer text-gray-900 bg-white"
                                                            />
                                                            <p className="text-purple-600 text-sm mt-2">{formatDateTimeArabic(deliveryFrom)}</p>
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-bold text-gray-700 mb-2">التسليم إلى</label>
                                                            <input 
                                                                type="datetime-local" 
                                                                value={formatDateForInput(deliveryTo)}
                                                                onChange={handleDeliveryToChange}
                                                                onClick={(e) => e.currentTarget.showPicker()}
                                                                className={`w-full p-4 rounded-xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-purple-100 cursor-pointer text-gray-900 bg-white ${
                                                                    fieldErrors.deliveryTo ? 'border-red-300 bg-red-50' : 'border-purple-200 focus:border-purple-500'
                                                                }`}
                                                            />
                                                            {fieldErrors.deliveryTo ? (
                                                                <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.deliveryTo}</p>
                                                            ) : (
                                                                <p className="text-purple-600 text-sm mt-2">{formatDateTimeArabic(deliveryTo)}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tender Time */}
                                                <div className="bg-gradient-to-r from-cyan-50 to-teal-50 rounded-2xl p-6 border border-cyan-100">
                                                    <h3 className="text-lg font-bold text-cyan-800 mb-4">⏰ توقيت المناقصة</h3>
                                                    <div className="grid md:grid-cols-2 gap-6">
                                                        <div>
                                                            <label className="block text-sm font-bold text-gray-700 mb-2">بدء المناقصة</label>
                                                            <input 
                                                                type="datetime-local" 
                                                                value={formatDateForInput(startTime)}
                                                                onChange={handleStartTimeChange}
                                                                onClick={(e) => e.currentTarget.showPicker()}
                                                                className="w-full p-4 rounded-xl border-2 border-cyan-200 focus:border-cyan-500 focus:outline-none focus:ring-4 focus:ring-cyan-100 transition-all cursor-pointer text-gray-900 bg-white"
                                                            />
                                                            <p className="text-cyan-600 text-sm mt-2">{formatDateTimeArabic(startTime)}</p>
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-bold text-gray-700 mb-2">نهاية المناقصة</label>
                                                            <input 
                                                                type="datetime-local" 
                                                                value={formatDateForInput(endTime)}
                                                                onChange={handleEndTimeChange}
                                                                onClick={(e) => e.currentTarget.showPicker()}
                                                                className={`w-full p-4 rounded-xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-cyan-100 cursor-pointer text-gray-900 bg-white ${
                                                                    fieldErrors.endTime ? 'border-red-300 bg-red-50' : 'border-cyan-200 focus:border-cyan-500'
                                                                }`}
                                                            />
                                                            {fieldErrors.endTime ? (
                                                                <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.endTime}</p>
                                                            ) : (
                                                                <p className="text-cyan-600 text-sm mt-2">{formatDateTimeArabic(endTime)}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Submit Button */}
                                        <button 
                                            type="submit" 
                                            disabled={loading}
                                            className={`w-full py-6 rounded-2xl text-white font-black text-xl shadow-2xl transition-all transform ${
                                                loading 
                                                    ? 'bg-gray-400 cursor-not-allowed' 
                                                    : 'bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-600 hover:via-teal-600 hover:to-emerald-600 hover:shadow-cyan-500/30 hover:scale-[1.02] hover:-translate-y-1 active:scale-[0.98]'
                                            }`}
                                        >
                                            {loading ? (
                                                <span className="flex items-center justify-center gap-3">
                                                    <div className="w-7 h-7 border-3 border-white/30 rounded-full animate-spin border-t-white"></div>
                                                    جاري إنشاء المناقصة...
                                                </span>
                                            ) : (
                                                <span className="flex items-center justify-center gap-3">
                                                    <span className="text-2xl">📋</span>
                                                    إنشاء المناقصة
                                                </span>
                                            )}
                                        </button>
                                    </>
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
