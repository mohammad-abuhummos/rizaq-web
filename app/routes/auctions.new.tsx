import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Header } from '~/components/Header';
import { listFarmsByUser } from '~/lib/services/farm';
import { getCropsByFarm } from '~/lib/services/crop';
import { createAuction } from '~/lib/services/auction';
import { uploadImage, type ImageFile } from '~/lib/services/image';
import { getAuthUser } from '~/lib/storage/auth-storage';

// Constants matching mobile app
const SECOND_END_OFFSET_MS = 2 * 60 * 60 * 1000; // 2 hours
const MIN_SECOND_END_GAP_MS = 60 * 1000; // 1 minute

// Helper functions matching mobile app
const getDefaultSecondEndTime = (start: Date, end: Date): Date | null => {
    const gap = end.getTime() - start.getTime();
    if (gap <= MIN_SECOND_END_GAP_MS) {
        return null;
    }

    let candidate = new Date(end.getTime() - SECOND_END_OFFSET_MS);
    if (candidate <= start) {
        candidate = new Date(end.getTime() - MIN_SECOND_END_GAP_MS);
        if (candidate <= start) {
            candidate = new Date(start.getTime() + MIN_SECOND_END_GAP_MS);
            if (candidate >= end) {
                return null;
            }
        }
    }

    return candidate;
};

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

type FieldKey = 'farm' | 'crop' | 'startingPrice' | 'minIncrement' | 'startTime' | 'endTime' | 'secondEndTime';

// Validation messages in Arabic (matching mobile app)
const REQUIRED_FIELD_MESSAGE = 'هذا الحقل مطلوب';
const NUMERIC_VALUE_MESSAGE = 'يرجى إدخال قيمة رقمية صالحة';
const END_TIME_AFTER_START_MESSAGE = 'يجب أن يكون وقت النهاية بعد وقت البداية';
const SECOND_END_AFTER_START_MESSAGE = 'يجب أن يكون وقت النهاية الثاني بعد وقت البداية';
const SECOND_END_BEFORE_END_MESSAGE = 'يجب أن يكون وقت النهاية الثاني قبل وقت النهاية الرئيسية';

export default function CreateAuction() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});

    // Data
    const [farms, setFarms] = useState<any[]>([]);
    const [crops, setCrops] = useState<any[]>([]);
    const [loadingFarms, setLoadingFarms] = useState(true);
    const [loadingCrops, setLoadingCrops] = useState(false);

    // Form State
    const [selectedFarmId, setSelectedFarmId] = useState<string>('');
    const [selectedCropId, setSelectedCropId] = useState<string>('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startingPrice, setStartingPrice] = useState('');
    const [minIncrement, setMinIncrement] = useState('');
    
    // Time state using Date objects (like mobile app)
    const initialTimes = useMemo(() => {
        const start = new Date();
        const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
        const second = getDefaultSecondEndTime(start, end);
        return { start, end, second };
    }, []);
    
    const [startTime, setStartTime] = useState<Date>(initialTimes.start);
    const [endTime, setEndTime] = useState<Date>(initialTimes.end);
    const [secondEndTime, setSecondEndTime] = useState<Date | null>(initialTimes.second);
    
    // Images
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [uploadingImages, setUploadingImages] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // User
    const [userId, setUserId] = useState<number | null>(null);
    
    // Animation states
    const [currentStep, setCurrentStep] = useState(1);

    // Get selected farm object
    const selectedFarm = useMemo(() => {
        if (!selectedFarmId) return null;
        return farms.find((f: any) => {
            const fid = f?.farmLandId || f?.id || f?.farmId;
            return String(fid) === selectedFarmId;
        }) || null;
    }, [farms, selectedFarmId]);

    // Get selected crop object
    const selectedCrop = useMemo(() => {
        if (!selectedCropId) return null;
        return crops.find((c: any) => {
            const cid = c?.cropId || c?.id;
            return String(cid) === selectedCropId;
        }) || null;
    }, [crops, selectedCropId]);

    // Filter available crops only
    const availableCrops = useMemo(() => {
        return crops.filter((c: any) => c?.status === 'available');
    }, [crops]);

    // Clear field error helper
    const clearFieldError = (field: FieldKey) => {
        setFieldErrors((prev) => {
            if (!prev || !prev[field]) return prev;
            const { [field]: _removed, ...rest } = prev;
            return rest;
        });
    };

    useEffect(() => {
        const loadData = async () => {
            setLoadingFarms(true);
            const auth = getAuthUser<any>();
            if (auth?.userId || auth?.id) {
                const uid = Number(auth.userId || auth.id);
                setUserId(uid);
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
                if (Array.isArray(data)) {
                    setCrops(data);
                }
            })
            .catch(() => setCrops([]))
            .finally(() => setLoadingCrops(false));
    }, [selectedFarmId]);

    // Update secondEndTime when start/end changes
    useEffect(() => {
        if (secondEndTime === null) {
            const fallback = getDefaultSecondEndTime(startTime, endTime);
            if (fallback) {
                setSecondEndTime(fallback);
            }
        }
    }, [startTime, endTime, secondEndTime]);

    // Auto-clear secondEndTime error when it becomes valid
    useEffect(() => {
        if (!secondEndTime) return;
        if (secondEndTime > startTime && secondEndTime < endTime && fieldErrors.secondEndTime) {
            clearFieldError('secondEndTime');
        }
    }, [secondEndTime, startTime, endTime, fieldErrors.secondEndTime]);

    // Update current step based on selections
    useEffect(() => {
        if (selectedCropId) {
            setCurrentStep(3);
        } else if (selectedFarmId) {
            setCurrentStep(2);
        } else {
            setCurrentStep(1);
        }
    }, [selectedFarmId, selectedCropId]);

    // Handle image upload
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploadingImages(true);
        const newUrls: string[] = [];

        try {
            for (const file of Array.from(files)) {
                const imageFile: ImageFile = {
                    uri: URL.createObjectURL(file),
                    name: file.name,
                    type: file.type,
                };
                const response = await uploadImage(imageFile);
                if (response.success && response.data?.url) {
                    newUrls.push(response.data.url);
                }
            }
            setImageUrls(prev => [...prev, ...newUrls]);
        } catch (err) {
            console.error('Image upload failed:', err);
        } finally {
            setUploadingImages(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const removeImage = (index: number) => {
        setImageUrls(prev => prev.filter((_, i) => i !== index));
    };

    const validateFields = (): boolean => {
        const newErrors: Partial<Record<FieldKey, string>> = {};

        if (!selectedFarmId) newErrors.farm = REQUIRED_FIELD_MESSAGE;
        if (!selectedCropId) newErrors.crop = REQUIRED_FIELD_MESSAGE;

        if (!startingPrice.trim()) {
            newErrors.startingPrice = REQUIRED_FIELD_MESSAGE;
        } else if (Number.isNaN(Number(startingPrice))) {
            newErrors.startingPrice = NUMERIC_VALUE_MESSAGE;
        }

        if (!minIncrement.trim()) {
            newErrors.minIncrement = REQUIRED_FIELD_MESSAGE;
        } else if (Number.isNaN(Number(minIncrement))) {
            newErrors.minIncrement = NUMERIC_VALUE_MESSAGE;
        }

        if (endTime <= startTime) {
            newErrors.endTime = END_TIME_AFTER_START_MESSAGE;
        }

        // Validate secondEndTime (matching mobile app logic)
        if (secondEndTime) {
            if (secondEndTime <= startTime) {
                newErrors.secondEndTime = SECOND_END_AFTER_START_MESSAGE;
            } else if (secondEndTime >= endTime) {
                newErrors.secondEndTime = SECOND_END_BEFORE_END_MESSAGE;
            }
        }

        setFieldErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) return;

        if (!validateFields()) {
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const dto = {
                auctionTitle: title || undefined,
                auctionDescription: description || undefined,
                startingPrice: Number(startingPrice) || 0,
                minIncrement: Number(minIncrement) || 0,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                secondEndTime: secondEndTime?.toISOString() || undefined,
                cropId: Number(selectedCropId),
                imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
            };

            const res = await createAuction(userId, dto);
            if (res.success || res.auctionId || (res as any).data?.auctionId) {
                const id = (res as any).data?.auctionId || res.auctionId || (res as any).id;
                if (id) navigate(`/auctions/${id}/join`);
                else navigate('/auctions');
            } else {
                throw new Error('فشل الإنشاء');
            }
        } catch (e: any) {
            const detail = e?.detail || e?.response?.error?.detail || e?.response?.detail || e?.message;
            setError(detail || 'حدث خطأ ما');
        } finally {
            setLoading(false);
        }
    };

    // Handle date/time changes with validation
    const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newStart = new Date(e.target.value);
        setStartTime(newStart);
        
        if (endTime <= newStart) {
            setFieldErrors(prev => ({ ...prev, endTime: END_TIME_AFTER_START_MESSAGE }));
        } else {
            clearFieldError('endTime');
        }

        if (secondEndTime) {
            if (secondEndTime <= newStart) {
                setFieldErrors(prev => ({ ...prev, secondEndTime: SECOND_END_AFTER_START_MESSAGE }));
            } else if (secondEndTime >= endTime) {
                setFieldErrors(prev => ({ ...prev, secondEndTime: SECOND_END_BEFORE_END_MESSAGE }));
            } else {
                clearFieldError('secondEndTime');
            }
        }
    };

    const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newEnd = new Date(e.target.value);
        setEndTime(newEnd);
        
        if (newEnd <= startTime) {
            setFieldErrors(prev => ({ ...prev, endTime: END_TIME_AFTER_START_MESSAGE }));
        } else {
            clearFieldError('endTime');
        }

        if (secondEndTime && secondEndTime >= newEnd) {
            setFieldErrors(prev => ({ ...prev, secondEndTime: SECOND_END_BEFORE_END_MESSAGE }));
        }
    };

    const handleSecondEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newSecondEnd = new Date(e.target.value);
        setSecondEndTime(newSecondEnd);
        
        if (newSecondEnd <= startTime) {
            setFieldErrors(prev => ({ ...prev, secondEndTime: SECOND_END_AFTER_START_MESSAGE }));
        } else if (newSecondEnd >= endTime) {
            setFieldErrors(prev => ({ ...prev, secondEndTime: SECOND_END_BEFORE_END_MESSAGE }));
        } else {
            clearFieldError('secondEndTime');
        }
    };

    const clearSecondEndTime = () => {
        setSecondEndTime(null);
        clearFieldError('secondEndTime');
    };

    const showNoFarmsScreen = !loadingFarms && farms.length === 0;
    const showNoCropsScreen = selectedFarmId && !loadingCrops && availableCrops.length === 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 pb-20">
            <Header />
            
            <div className="w-full max-w-4xl mx-auto px-4 py-8">
                {/* Animated Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-green-500 to-teal-600 shadow-2xl p-8 mb-8">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIwOSAxLjc5MS00IDQtNHM0IDEuNzkxIDQgNC0xLjc5MSA0LTQgNC00LTEuNzkxLTQtNHptLTIwIDBjMC0yLjIwOSAxLjc5MS00IDQtNHM0IDEuNzkxIDQgNC0xLjc5MSA0LTQgNC00LTEuNzkxLTQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
                    <div className="relative text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-4 animate-pulse">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h1 className="text-4xl font-black text-white mb-2 tracking-tight">إنشاء مزاد جديد</h1>
                        <p className="text-emerald-100 text-lg font-medium">املأ التفاصيل لإنشاء مزاد لمحصولك</p>
                        
                        {/* Progress Steps */}
                        <div className="flex justify-center gap-3 mt-6">
                            {[1, 2, 3].map((step) => (
                                <div key={step} className={`flex items-center ${step < 3 ? 'gap-3' : ''}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                                        currentStep >= step 
                                            ? 'bg-white text-emerald-600 shadow-lg scale-110' 
                                            : 'bg-white/20 text-white/60'
                                    }`}>
                                        {step === 1 ? '🌾' : step === 2 ? '📦' : '⏰'}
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
                            <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <span className="flex-1 font-medium">{error}</span>
                            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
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
                                تحتاج إلى إنشاء مزرعة قبل أن تتمكن من إنشاء مزاد. تُستخدم المزارع لإدارة محاصيلك.
                            </p>
                            <button
                                onClick={() => navigate('/farms/new')}
                                className="px-10 py-5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-2xl font-bold text-lg hover:from-emerald-600 hover:to-green-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1"
                            >
                                🌾 إنشاء أول مزرعة
                            </button>
                        </div>
                    </div>
                )}

                {/* No Crops Screen */}
                {showNoCropsScreen && (
                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-12 text-center border border-white/20">
                        <div className="max-w-md mx-auto">
                            <div className="w-28 h-28 bg-gradient-to-br from-blue-100 to-cyan-200 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
                                <span className="text-5xl">📦</span>
                            </div>
                            <h2 className="text-3xl font-black text-gray-900 mb-4">لا توجد محاصيل متاحة</h2>
                            <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                                المزرعة المحددة ليس بها محاصيل متاحة. تحتاج إلى إنشاء محصول قبل أن تتمكن من إنشاء مزاد.
                            </p>
                            <div className="flex gap-4 justify-center flex-wrap">
                                <button
                                    onClick={() => navigate(`/crops/new?farmId=${selectedFarmId}`)}
                                    className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-2xl font-bold hover:from-emerald-600 hover:to-green-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                                >
                                    🌿 إنشاء محصول
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedFarmId('');
                                        setSelectedCropId('');
                                        setFieldErrors({});
                                    }}
                                    className="px-8 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                                >
                                    اختر مزرعة أخرى
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Main Form */}
                {!showNoFarmsScreen && !showNoCropsScreen && (
                    <form onSubmit={handleCreate} className="space-y-6">
                        {/* Loading Farms */}
                        {loadingFarms && (
                            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-12 border border-white/20">
                                <div className="flex flex-col items-center justify-center">
                                    <div className="relative">
                                        <div className="w-16 h-16 border-4 border-emerald-200 rounded-full animate-spin border-t-emerald-600"></div>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-2xl">🌾</span>
                                        </div>
                                    </div>
                                    <span className="mt-4 text-gray-600 font-medium">جاري تحميل المزارع...</span>
                                </div>
                            </div>
                        )}

                        {!loadingFarms && (
                            <>
                                {/* Step 1: Farm Selection */}
                                <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-emerald-500/10">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                            ١
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900">اختر المزرعة</h2>
                                            <p className="text-gray-500 text-sm">حدد المزرعة التي تريد عرض المحصول منها</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <label className="block text-sm font-bold text-gray-700">
                                            المزرعة <span className="text-red-500">*</span>
                                        </label>
                                        <select 
                                            className={`w-full p-5 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-100 text-gray-900 bg-white text-lg font-medium ${
                                                fieldErrors.farm 
                                                    ? 'border-red-300 bg-red-50' 
                                                    : 'border-gray-200 focus:border-emerald-500 hover:border-emerald-300'
                                            }`}
                                            value={selectedFarmId}
                                            onChange={(e) => { 
                                                setSelectedFarmId(e.target.value); 
                                                setSelectedCropId(''); 
                                                clearFieldError('farm');
                                                clearFieldError('crop');
                                            }}
                                            required
                                        >
                                            <option value="">🌾 اختر مزرعة...</option>
                                            {farms.map(f => (
                                                <option key={f.farmLandId || f.id || f.farmId} value={f.farmLandId || f.id || f.farmId}>
                                                    {f.name}
                                                </option>
                                            ))}
                                        </select>
                                        {fieldErrors.farm && (
                                            <p className="text-red-600 text-sm font-medium flex items-center gap-2">
                                                <span>⚠️</span> {fieldErrors.farm}
                                            </p>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => navigate('/farms/new')}
                                            className="w-full py-4 border-2 border-dashed border-emerald-300 rounded-2xl text-emerald-600 font-bold hover:bg-emerald-50 hover:border-emerald-400 transition-all"
                                        >
                                            + إنشاء مزرعة جديدة
                                        </button>
                                    </div>
                                </div>

                                {/* Step 2: Crop Selection */}
                                {selectedFarm && (
                                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-blue-500/10 animate-fade-in">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                ٢
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-gray-900">اختر المحصول</h2>
                                                <p className="text-gray-500 text-sm">حدد المحصول الذي تريد بيعه بالمزاد</p>
                                            </div>
                                        </div>

                                        {loadingCrops ? (
                                            <div className="flex items-center justify-center py-8">
                                                <div className="w-10 h-10 border-3 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
                                                <span className="mr-4 text-gray-600 font-medium">جاري تحميل المحاصيل...</span>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                <label className="block text-sm font-bold text-gray-700">
                                                    المحصول <span className="text-red-500">*</span>
                                                </label>
                                                <select 
                                                    className={`w-full p-5 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-blue-100 text-gray-900 bg-white text-lg font-medium ${
                                                        fieldErrors.crop 
                                                            ? 'border-red-300 bg-red-50' 
                                                            : 'border-gray-200 focus:border-blue-500 hover:border-blue-300'
                                                    }`}
                                                    value={selectedCropId}
                                                    onChange={(e) => {
                                                        setSelectedCropId(e.target.value);
                                                        clearFieldError('crop');
                                                    }}
                                                    required
                                                >
                                                    <option value="">📦 اختر محصول...</option>
                                                    {availableCrops.map(c => (
                                                        <option key={c.cropId || c.id} value={c.cropId || c.id}>
                                                            {c.name} - {c.quantity} {c.unit}
                                                        </option>
                                                    ))}
                                                </select>
                                                {fieldErrors.crop && (
                                                    <p className="text-red-600 text-sm font-medium flex items-center gap-2">
                                                        <span>⚠️</span> {fieldErrors.crop}
                                                    </p>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/crops/new?farmId=${selectedFarmId}`)}
                                                    className="w-full py-4 border-2 border-dashed border-blue-300 rounded-2xl text-blue-600 font-bold hover:bg-blue-50 hover:border-blue-400 transition-all"
                                                >
                                                    + إنشاء محصول جديد
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Step 3: Auction Details */}
                                {selectedCrop && (
                                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-orange-500/10 animate-fade-in">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                ٣
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-gray-900">تفاصيل المزاد</h2>
                                                <p className="text-gray-500 text-sm">أدخل معلومات المزاد والتسعير</p>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            {/* Title */}
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">عنوان المزاد</label>
                                                <input 
                                                    type="text" 
                                                    value={title}
                                                    onChange={(e) => setTitle(e.target.value)}
                                                    placeholder="مثال: محصول قمح ممتاز من مزرعتي"
                                                    className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all text-lg"
                                                />
                                                <p className="text-xs text-gray-500 mt-2">اختياري - سيتم استخدام اسم المحصول إذا تركته فارغاً</p>
                                            </div>

                                            {/* Description */}
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">الوصف</label>
                                                <textarea 
                                                    value={description}
                                                    onChange={(e) => setDescription(e.target.value)}
                                                    rows={4}
                                                    placeholder="اكتب وصفاً تفصيلياً للمزاد والمحصول..."
                                                    className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-100 transition-all resize-none text-lg"
                                                />
                                            </div>

                                            {/* Pricing */}
                                            <div className="grid md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                                        السعر الابتدائي (ل.س) <span className="text-red-500">*</span>
                                                    </label>
                                                    <input 
                                                        type="number" 
                                                        value={startingPrice}
                                                        onChange={(e) => {
                                                            setStartingPrice(e.target.value);
                                                            clearFieldError('startingPrice');
                                                        }}
                                                        required
                                                        min="0"
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-orange-100 text-lg ${
                                                            fieldErrors.startingPrice 
                                                                ? 'border-red-300 bg-red-50' 
                                                                : 'border-gray-200 focus:border-orange-500'
                                                        }`}
                                                    />
                                                    {fieldErrors.startingPrice && (
                                                        <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.startingPrice}</p>
                                                    )}
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                                        الحد الأدنى للزيادة (ل.س) <span className="text-red-500">*</span>
                                                    </label>
                                                    <input 
                                                        type="number" 
                                                        value={minIncrement}
                                                        onChange={(e) => {
                                                            setMinIncrement(e.target.value);
                                                            clearFieldError('minIncrement');
                                                        }}
                                                        required
                                                        min="0"
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-orange-100 text-lg ${
                                                            fieldErrors.minIncrement 
                                                                ? 'border-red-300 bg-red-50' 
                                                                : 'border-gray-200 focus:border-orange-500'
                                                        }`}
                                                    />
                                                    {fieldErrors.minIncrement && (
                                                        <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.minIncrement}</p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Image Upload */}
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">صور المزاد</label>
                                                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 hover:border-orange-400 transition-all bg-gray-50/50">
                                                    <input
                                                        ref={fileInputRef}
                                                        type="file"
                                                        accept="image/*"
                                                        multiple
                                                        onChange={handleImageUpload}
                                                        className="hidden"
                                                        id="image-upload"
                                                    />
                                                    
                                                    {imageUrls.length > 0 && (
                                                        <div className="grid grid-cols-3 md:grid-cols-5 gap-4 mb-4">
                                                            {imageUrls.map((url, index) => (
                                                                <div key={index} className="relative group">
                                                                    <img 
                                                                        src={url} 
                                                                        alt={`صورة ${index + 1}`} 
                                                                        className="w-full h-24 object-cover rounded-xl"
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeImage(index)}
                                                                        className="absolute -top-2 -left-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                                                    >
                                                                        ✕
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                    
                                                    <label 
                                                        htmlFor="image-upload"
                                                        className={`flex flex-col items-center justify-center cursor-pointer py-6 ${uploadingImages ? 'opacity-50 pointer-events-none' : ''}`}
                                                    >
                                                        {uploadingImages ? (
                                                            <>
                                                                <div className="w-12 h-12 border-3 border-orange-200 rounded-full animate-spin border-t-orange-600 mb-3"></div>
                                                                <span className="text-gray-500">جاري رفع الصور...</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-3">
                                                                    <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                                    </svg>
                                                                </div>
                                                                <span className="text-orange-600 font-bold">اضغط لإضافة صور</span>
                                                                <span className="text-gray-400 text-sm mt-1">أو اسحب وأفلت الصور هنا</span>
                                                            </>
                                                        )}
                                                    </label>
                                                </div>
                                                <p className="text-xs text-gray-500 mt-2">اختياري - يمكنك ترك هذا الحقل فارغاً إذا كنت تفضل استخدام صور المحصول فقط</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Step 4: Timing */}
                                {selectedCrop && (
                                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 transition-all duration-500 hover:shadow-purple-500/10 animate-fade-in">
                                        <div className="flex items-center gap-4 mb-8">
                                            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-violet-600 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-lg">
                                                ٤
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-gray-900">توقيت المزاد</h2>
                                                <p className="text-gray-500 text-sm">حدد متى يبدأ وينتهي المزاد</p>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            {/* Start Time */}
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                                    وقت البداية <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <input 
                                                        type="datetime-local" 
                                                        value={formatDateForInput(startTime)}
                                                        onChange={handleStartTimeChange}
                                                        onClick={(e) => e.currentTarget.showPicker()}
                                                        required
                                                        className="w-full p-4 rounded-2xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all text-lg cursor-pointer text-gray-900 bg-white"
                                                    />
                                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500">
                                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <p className="text-gray-500 text-sm mt-2">📅 {formatDateTimeArabic(startTime)}</p>
                                            </div>

                                            {/* End Time */}
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                                    وقت النهاية <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <input 
                                                        type="datetime-local" 
                                                        value={formatDateForInput(endTime)}
                                                        onChange={handleEndTimeChange}
                                                        onClick={(e) => e.currentTarget.showPicker()}
                                                        required
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-purple-100 text-lg cursor-pointer text-gray-900 bg-white ${
                                                            fieldErrors.endTime 
                                                                ? 'border-red-300 bg-red-50' 
                                                                : 'border-gray-200 focus:border-purple-500'
                                                        }`}
                                                    />
                                                    <div className={`absolute left-4 top-1/2 -translate-y-1/2 ${fieldErrors.endTime ? 'text-red-500' : 'text-purple-500'}`}>
                                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                {fieldErrors.endTime ? (
                                                    <p className="text-red-600 text-sm mt-2 font-medium">⚠️ {fieldErrors.endTime}</p>
                                                ) : (
                                                    <p className="text-gray-500 text-sm mt-2">📅 {formatDateTimeArabic(endTime)}</p>
                                                )}
                                            </div>

                                            {/* Second End Time - Matching Mobile App */}
                                            <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-2xl p-6 border border-purple-100">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div>
                                                        <label className="block text-sm font-bold text-purple-800">
                                                            وقت النهاية الثاني
                                                        </label>
                                                        <p className="text-purple-600 text-xs mt-1">
                                                            يجب أن يكون بعد وقت البداية وقبل وقت النهاية الرئيسية
                                                        </p>
                                                    </div>
                                                    {secondEndTime && (
                                                        <button
                                                            type="button"
                                                            onClick={clearSecondEndTime}
                                                            className="text-red-500 hover:text-red-700 text-sm font-bold flex items-center gap-1 transition-colors"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                            مسح
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="relative">
                                                    <input 
                                                        type="datetime-local" 
                                                        value={secondEndTime ? formatDateForInput(secondEndTime) : ''}
                                                        onChange={handleSecondEndTimeChange}
                                                        onClick={(e) => e.currentTarget.showPicker()}
                                                        className={`w-full p-4 rounded-xl border-2 transition-all focus:outline-none focus:ring-4 focus:ring-purple-100 text-lg cursor-pointer text-gray-900 bg-white ${
                                                            fieldErrors.secondEndTime 
                                                                ? 'border-red-300 bg-red-50' 
                                                                : 'border-purple-200 focus:border-purple-500'
                                                        }`}
                                                    />
                                                    <div className={`absolute left-4 top-1/2 -translate-y-1/2 ${fieldErrors.secondEndTime ? 'text-red-500' : 'text-purple-500'}`}>
                                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                {fieldErrors.secondEndTime ? (
                                                    <p className="text-red-600 text-sm mt-3 font-medium bg-red-50 p-3 rounded-xl">
                                                        ⚠️ {fieldErrors.secondEndTime}
                                                    </p>
                                                ) : secondEndTime ? (
                                                    <p className="text-purple-600 text-sm mt-3">📅 {formatDateTimeArabic(secondEndTime)}</p>
                                                ) : (
                                                    <p className="text-purple-400 text-sm mt-3">اضغط لتحديد وقت النهاية الثاني</p>
                                                )}
                                            </div>

                                            {/* Time Summary Card */}
                                            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white">
                                                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                                    <span className="text-2xl">⏱️</span> ملخص التوقيت
                                                </h3>
                                                <div className="space-y-3">
                                                    <div className="flex justify-between items-center py-2 border-b border-white/10">
                                                        <span className="text-slate-400">البداية</span>
                                                        <span className="font-bold text-emerald-400">{formatDateTimeArabic(startTime)}</span>
                                                    </div>
                                                    {secondEndTime && (
                                                        <div className="flex justify-between items-center py-2 border-b border-white/10">
                                                            <span className="text-slate-400">النهاية الثانية</span>
                                                            <span className="font-bold text-purple-400">{formatDateTimeArabic(secondEndTime)}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex justify-between items-center py-2">
                                                        <span className="text-slate-400">النهاية</span>
                                                        <span className="font-bold text-red-400">{formatDateTimeArabic(endTime)}</span>
                                                    </div>
                                                </div>
                                            </div>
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
                                                : 'bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 hover:from-emerald-600 hover:via-green-600 hover:to-teal-600 hover:shadow-emerald-500/30 hover:scale-[1.02] hover:-translate-y-1 active:scale-[0.98]'
                                        }`}
                                    >
                                        {loading ? (
                                            <span className="flex items-center justify-center gap-3">
                                                <div className="w-7 h-7 border-3 border-white/30 rounded-full animate-spin border-t-white"></div>
                                                جاري إنشاء المزاد...
                                            </span>
                                        ) : (
                                            <span className="flex items-center justify-center gap-3">
                                                <span className="text-2xl">🔨</span>
                                                إنشاء المزاد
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
