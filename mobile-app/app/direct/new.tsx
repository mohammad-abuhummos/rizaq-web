import { BottomSheetSelect, SelectOption } from '@/components/ui/bottom-sheet-select';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { getCropsByFarm } from '@/services/crop';
import { createDirectListing } from '@/services/direct';
import { listFarmsByUser } from '@/services/farm';
import { getAuthUser } from '@/storage/auth-storage';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

const UNITS: SelectOption[] = [
    { label: 'كيلوغرام (كجم)', value: 'kg' },
    { label: 'طن', value: 'ton' },
    { label: 'صندوق', value: 'box' },
    { label: 'كيس', value: 'bag' },
    { label: 'قطعة', value: 'piece' },
    { label: 'حزمة', value: 'bundle' },
    { label: 'ليتر', value: 'liter' },
];

const FORM_STEPS = [
    {
        key: 'source',
        title: 'المصدر',
        description: 'اختر المزرعة والمحصول',
    },
    {
        key: 'details',
        title: 'تفاصيل العرض',
        description: 'املأ بيانات السعر والكمية',
    },
    {
        key: 'extras',
        title: 'معلومات إضافية',
        description: 'حدد الموقع وأضف الصور',
    },
] as const;

type SectionCardProps = {
    title: string;
    subtitle?: string;
    badge?: string;
    children: ReactNode;
};

const SectionCard = ({ title, subtitle, badge, children }: SectionCardProps) => (
    <View className="p-5 mb-5 bg-white rounded-3xl border border-gray-100 shadow-sm">
        <View className="flex-row-reverse justify-between items-start">
            <View className="flex-1 items-end">
                <Text className="text-base text-gray-900 font-cairo-bold">{title}</Text>
                {!!subtitle && (
                    <Text className="mt-1 text-sm text-right text-gray-500 font-cairo">
                        {subtitle}
                    </Text>
                )}
            </View>
            {!!badge && (
                <View className="px-3 py-1 bg-emerald-50 rounded-full border border-emerald-100">
                    <Text className="text-xs text-emerald-700 font-cairo-bold">{badge}</Text>
                </View>
            )}
        </View>
        <View className="mt-4">
            {children}
        </View>
    </View>
);

export default function NewDirectListingScreen() {
    const { createdFarmId } = useLocalSearchParams<{ createdFarmId?: string }>();
    const [sellerUserId, setSellerUserId] = useState<number | null>(null);
    const [title, setTitle] = useState<string>('');
    // Crop selection
    const [farms, setFarms] = useState<any[]>([]);
    const [selectedFarm, setSelectedFarm] = useState<any | null>(null);
    const [crops, setCrops] = useState<any[]>([]);
    const [selectedCrop, setSelectedCrop] = useState<any | null>(null);
    const [unit, setUnit] = useState<string>('');
    const [unitPrice, setUnitPrice] = useState<string>('');
    const [availableQty, setAvailableQty] = useState<string>('');
    const [minOrderQty, setMinOrderQty] = useState<string>('');
    const [maxOrderQty, setMaxOrderQty] = useState<string>('');
    const [location, setLocation] = useState<string>('');
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(false); // submitting
    const [loadingData, setLoadingData] = useState<boolean>(true); // initial farms load
    const [error, setError] = useState<string | null>(null);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const totalSteps = FORM_STEPS.length;
    const isLastStep = currentStep === totalSteps - 1;

    useEffect(() => {
        const load = async () => {
            const u = await getAuthUser<any>();
            setSellerUserId(u?.userId || u?.id || null);
        };
        load();
    }, []);

    // Load farms for the user
    useEffect(() => {
        const run = async () => {
            if (!sellerUserId) return;
            setLoadingData(true);
            try {
                const res = await listFarmsByUser(sellerUserId);
                const data = (res as any)?.data ?? res;
                if (Array.isArray(data)) setFarms(data);
            } catch (e: any) {
                setError(e?.message || 'فشل في تحميل المزارع');
            } finally {
                setLoadingData(false);
            }
        };
        run();
    }, [sellerUserId]);

    // Load crops when farm changes
    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            if (!selectedFarm?.farmLandId && !selectedFarm?.id && !selectedFarm?.farmId) {
                if (!cancelled) setCrops([]);
                return;
            }
            const farmId = selectedFarm?.farmLandId || selectedFarm?.id || selectedFarm?.farmId;
            try {
                const res = await getCropsByFarm(Number(farmId));
                const data = (res as any)?.data ?? res;
                if (!cancelled && Array.isArray(data)) setCrops(data);
            } catch (e: any) {
                if (!cancelled) setError(e?.message || 'فشل في تحميل المحاصيل');
            }
        };
        load();
        return () => { cancelled = true; };
    }, [selectedFarm]);

    // Auto-select farm if we returned from create crop with createdFarmId
    const appliedParamSelectRef = useRef(false);
    useEffect(() => {
        if (appliedParamSelectRef.current) return;
        if (!createdFarmId) return;
        if (!farms.length) return;
        const f = farms.find((x: any) => {
            const fid = x?.farmLandId || x?.id || x?.farmId;
            return String(fid) === String(createdFarmId);
        });
        if (f) {
            setSelectedFarm(f);
            appliedParamSelectRef.current = true;
        }
    }, [farms, createdFarmId]);

    const validateStep = (stepIndex: number) => {
        if (stepIndex === 0) {
            if (!selectedFarm) {
                Alert.alert('تنبيه', 'يرجى اختيار المزرعة أولاً');
                return false;
            }
            if (!selectedCrop) {
                Alert.alert('تنبيه', 'يرجى اختيار المحصول قبل المتابعة');
                return false;
            }
        }
        if (stepIndex === 1) {
            if (!unit) {
                Alert.alert('تنبيه', 'يرجى اختيار الوحدة');
                return false;
            }
            const priceValue = Number(unitPrice);
            if (!priceValue || priceValue <= 0) {
                Alert.alert('تنبيه', 'أدخل سعر وحدة صالحاً');
                return false;
            }
            const availableValue = Number(availableQty);
            if (!availableValue || availableValue <= 0) {
                Alert.alert('تنبيه', 'أدخل كمية متاحة صحيحة');
                return false;
            }
            const minValue = Number(minOrderQty);
            if (!minValue || minValue <= 0) {
                Alert.alert('تنبيه', 'أدخل الحد الأدنى للطلب');
                return false;
            }
            if (maxOrderQty) {
                const maxValue = Number(maxOrderQty);
                if (maxValue <= 0) {
                    Alert.alert('تنبيه', 'الحد الأقصى يجب أن يكون أكبر من صفر');
                    return false;
                }
                if (minValue > maxValue) {
                    Alert.alert('تنبيه', 'الحد الأدنى لا يمكن أن يتجاوز الحد الأقصى');
                    return false;
                }
            }
        }
        return true;
    };

    const onSubmit = async () => {
        if (!sellerUserId) {
            Alert.alert('خطأ', 'المستخدم غير موجود');
            return;
        }
        if (!selectedCrop) {
            Alert.alert('خطأ', 'يرجى اختيار المحصول');
            return;
        }
        const price = Number(unitPrice);
        const avail = Number(availableQty);
        const min = Number(minOrderQty);
        const max = maxOrderQty ? Number(maxOrderQty) : undefined;
        if (!unit) {
            Alert.alert('خطأ', 'يرجى إدخال الوحدة');
            return;
        }
        if (!price || price <= 0) {
            Alert.alert('خطأ', 'يرجى إدخال سعر صحيح');
            return;
        }
        if (!avail || avail <= 0) {
            Alert.alert('خطأ', 'يرجى إدخال كمية متاحة صحيحة');
            return;
        }
        if (!min || min <= 0) {
            Alert.alert('خطأ', 'يرجى إدخال الحد الأدنى للطلب');
            return;
        }
        if (max !== undefined && max <= 0) {
            Alert.alert('خطأ', 'الحد الأقصى يجب أن يكون أكبر من 0');
            return;
        }
        if (max !== undefined && min > max) {
            Alert.alert('خطأ', 'الحد الأدنى لا يمكن أن يتجاوز الحد الأقصى');
            return;
        }

        const dto: any = {
            sellerUserId,
            title: title || undefined,
            cropId: Number(selectedCrop?.cropId || selectedCrop?.id),
            cropName: (selectedCrop?.name || selectedCrop?.product?.nameAr || selectedCrop?.product?.nameEn || undefined),
            unit,
            unitPrice: price,
            availableQty: avail,
            minOrderQty: min,
            maxOrderQty: max,
            location: location || undefined,
            imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
        };

        setLoading(true);
        setError(null);
        try {
            await createDirectListing(dto);
            Alert.alert('نجح', 'تم إنشاء القائمة بنجاح', [
                { text: 'حسناً', onPress: () => router.back() }
            ]);
        } catch (e: any) {
            const detail = e?.detail || e?.response?.error?.detail || e?.response?.detail || e?.message;
            setError(detail || 'فشل في إنشاء القائمة');
        } finally {
            setLoading(false);
        }
    };

    const handleNextStep = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => Math.min(prev + 1, totalSteps - 1));
        }
    };

    const handlePrevStep = () => {
        setCurrentStep(prev => Math.max(prev - 1, 0));
    };

    const handlePrimaryAction = () => {
        if (loading) return;
        if (isLastStep) {
            onSubmit();
        } else {
            handleNextStep();
        }
    };

    const handleSecondaryAction = () => {
        if (loading) return;
        handlePrevStep();
    };

    const primaryActionLabel = isLastStep
        ? (loading ? 'جاري الإنشاء...' : 'إنشاء القائمة')
        : 'التالي';

    const renderStepProgress = () => (
        <View className="px-4 py-5 mb-5 bg-white rounded-3xl border border-white shadow-lg">
            <View className="flex-row gap-2 items-start">
                {FORM_STEPS.map((step, index) => {
                    const isActive = index === currentStep;
                    const isComplete = index < currentStep;
                    return (
                        <View key={step.key} className="flex-1 items-center">
                            <View className="flex-row items-center w-full">
                                <View
                                    className={`h-10 w-10 items-center justify-center rounded-full border-2 ${isComplete
                                        ? 'bg-emerald-500 border-emerald-500'
                                        : isActive
                                            ? 'bg-white border-emerald-500'
                                            : 'bg-white border-gray-200'
                                        }`}
                                >
                                    {isComplete ? (
                                        <Ionicons name="checkmark" size={20} color="white" />
                                    ) : (
                                        <Text
                                            className={`text-sm font-cairo-bold ${isActive ? 'text-emerald-600' : 'text-gray-400'
                                                }`}
                                        >
                                            {index + 1}
                                        </Text>
                                    )}
                                </View>
                                {index < FORM_STEPS.length - 1 && (
                                    <View
                                        className={`mx-2 h-[2px] flex-1 ${index < currentStep ? 'bg-emerald-500' : 'bg-gray-200'
                                            }`}
                                    />
                                )}
                            </View>
                            <Text
                                className={`mt-2 text-center text-xs font-cairo-bold ${isActive ? 'text-gray-900' : 'text-gray-500'
                                    }`}
                            >
                                {step.title}
                            </Text>
                            <Text className="text-center text-[10px] font-cairo text-gray-400">
                                {step.description}
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );

    const renderFarmSelection = () => (
        <SectionCard
            title="اختيار المزرعة"
            subtitle="حدد المزرعة التي ستورد منها منتجاتك"
            badge="الخطوة ١"
        >
            {loadingData && (
                <View className="flex-row-reverse justify-center items-center py-3">
                    <ActivityIndicator color="#16A34A" />
                    <Text className="mr-2 text-sm text-gray-600 font-cairo">
                        جاري تحميل المزارع...
                    </Text>
                </View>
            )}
            {!loadingData && farms.length === 0 && (
                <View className="items-center">
                    <Text className="mb-2 text-base text-center text-gray-800 font-cairo-bold">
                        لا توجد مزارع متاحة
                    </Text>
                    <Text className="mb-4 text-sm text-center text-gray-500 font-cairo">
                        تحتاج إلى إنشاء مزرعة قبل اختيار المحصول.
                    </Text>
                    <Pressable
                        onPress={() => router.push('/farms/create' as any)}
                        className="py-3 w-full bg-green-600 rounded-2xl"
                    >
                        <Text className="text-center text-white font-cairo-bold">إنشاء مزرعة جديدة</Text>
                    </Pressable>
                </View>
            )}
            {!loadingData && farms.length > 0 && (
                <View className="space-y-3">
                    {farms.map((f: any) => {
                        const fid = f?.farmLandId || f?.id || f?.farmId;
                        const name = f?.name || `مزرعة #${fid}`;
                        const locationText = f?.location || f?.governorate || f?.city || '';
                        const selected = (selectedFarm?.farmLandId || selectedFarm?.id || selectedFarm?.farmId) === fid;
                        return (
                            <Pressable
                                key={String(fid)}
                                onPress={() => {
                                    setSelectedFarm(f);
                                    setSelectedCrop(null);
                                }}
                                className={`flex-row-reverse items-center justify-between rounded-2xl border-2 px-4 py-3 ${selected ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-gray-200'
                                    }`}
                            >
                                <View className="flex-1 items-end mr-3">
                                    <Text
                                        className={`text-base font-cairo-bold ${selected ? 'text-emerald-800' : 'text-gray-800'
                                            }`}
                                    >
                                        {name}
                                    </Text>
                                    {!!locationText && (
                                        <Text className="text-sm text-gray-500 font-cairo">
                                            {locationText}
                                        </Text>
                                    )}
                                </View>
                                {selected ? (
                                    <View className="justify-center items-center w-10 h-10 bg-emerald-500 rounded-full">
                                        <Ionicons name="checkmark" size={20} color="white" />
                                    </View>
                                ) : (
                                    <View className="justify-center items-center w-10 h-10 rounded-full border border-gray-200">
                                        <Ionicons name="leaf-outline" size={20} color="#9CA3AF" />
                                    </View>
                                )}
                            </Pressable>
                        );
                    })}
                </View>
            )}
        </SectionCard>
    );

    const renderCropSelection = () => {
        if (!selectedFarm) return null;
        const fid = selectedFarm?.farmLandId || selectedFarm?.id || selectedFarm?.farmId;
        const goToCreateCrop = () => {
            const returnTo = `/direct/new?createdFarmId=${encodeURIComponent(String(fid))}`;
            router.push(`/crops/create?farmLandId=${encodeURIComponent(String(fid))}&returnTo=${encodeURIComponent(returnTo)}` as any);
        };
        return (
            <SectionCard
                title="اختيار المحصول"
                subtitle="اختر أحد المحاصيل المرتبطة بالمزرعة"
                badge="الخطوة ١"
            >
                {crops.length > 0 && (
                    <View className="space-y-3">
                        {crops.map((c: any) => {
                            const cid = c?.cropId || c?.id;
                            const name = c?.name || c?.product?.nameAr || c?.product?.nameEn || `محصول #${cid}`;
                            const selected = (selectedCrop?.cropId || selectedCrop?.id) === cid;
                            return (
                                <Pressable
                                    key={String(cid)}
                                    onPress={() => setSelectedCrop(c)}
                                    className={`rounded-2xl border-2 px-4 py-3 ${selected ? 'bg-blue-50 border-blue-500' : 'bg-white border-gray-200'
                                        }`}
                                >
                                    <Text
                                        className={`text-base font-cairo-bold text-right ${selected ? 'text-blue-900' : 'text-gray-800'
                                            }`}
                                    >
                                        {name}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                )}
                {crops.length === 0 && (
                    <View className="px-4 py-5 bg-gray-50 rounded-2xl border border-gray-300 border-dashed">
                        <Text className="mb-3 text-sm text-center text-gray-600 font-cairo">
                            لا توجد محاصيل لهذه المزرعة.
                        </Text>
                        <Pressable onPress={goToCreateCrop} className="py-3 bg-green-600 rounded-2xl">
                            <Text className="text-center text-white font-cairo-bold">إنشاء محصول الآن</Text>
                        </Pressable>
                    </View>
                )}
                <Pressable
                    onPress={goToCreateCrop}
                    className="py-3 mt-4 rounded-2xl border-2 border-gray-300 border-dashed"
                >
                    <Text className="text-center text-gray-600 font-cairo-bold">+ إضافة محصول جديد</Text>
                </Pressable>
            </SectionCard>
        );
    };

    const renderDetailsStep = () => (
        <>
            <SectionCard
                title="التعريف بالمنتج"
                subtitle="أدخل عنواناً واضحاً وتأكد من المحصول المحدد"
                badge="الخطوة ٢"
            >
                <View className="mb-4">
                    <Text className="mb-2 text-right text-gray-700 font-cairo-semibold">
                        العنوان
                    </Text>
                    <TextInput
                        value={title}
                        onChangeText={setTitle}
                        placeholder="مثال: طماطم طازجة"
                        placeholderTextColor="#9CA3AF"
                        className="p-3 text-right bg-white rounded-2xl border border-gray-200"
                        style={{ fontFamily: 'Cairo-Regular' }}
                    />
                </View>
                {selectedCrop && (
                    <View className="px-4 py-3 bg-gray-50 rounded-2xl border border-gray-100">
                        <Text className="text-sm text-gray-500 font-cairo">المحصول المحدد</Text>
                        <Text className="mt-1 text-base text-right text-gray-800 font-cairo-bold">
                            {selectedCrop?.name || selectedCrop?.product?.nameAr || selectedCrop?.product?.nameEn}
                        </Text>
                    </View>
                )}
            </SectionCard>

            <SectionCard
                title="التسعير والكميات"
                subtitle="حدد الأسعار والحدود لطلبات الشراء"
                badge="الخطوة ٢"
            >
                <View className="mb-4">
                    <Text className="mb-2 text-right text-gray-700 font-cairo-semibold">
                        الوحدة *
                    </Text>
                    <BottomSheetSelect
                        label="الوحدة"
                        placeholder="اختر الوحدة"
                        value={unit}
                        options={UNITS}
                        onChange={setUnit}
                        required
                    />
                </View>
                <View className="flex-row-reverse gap-3 mb-4">
                    <View className="flex-1">
                        <Text className="mb-2 text-right text-gray-700 font-cairo-semibold">
                            السعر للوحدة *
                        </Text>
                        <TextInput
                            value={unitPrice}
                            onChangeText={setUnitPrice}
                            placeholder="مثال: 15"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="numeric"
                            className="p-3 text-right bg-white rounded-2xl border border-gray-200"
                            style={{ fontFamily: 'Cairo-Regular' }}
                        />
                    </View>
                    <View className="flex-1">
                        <Text className="mb-2 text-right text-gray-700 font-cairo-semibold">
                            الكمية المتاحة *
                        </Text>
                        <TextInput
                            value={availableQty}
                            onChangeText={setAvailableQty}
                            placeholder="مثال: 100"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="numeric"
                            className="p-3 text-right bg-white rounded-2xl border border-gray-200"
                            style={{ fontFamily: 'Cairo-Regular' }}
                        />
                    </View>
                </View>
                <View className="flex-row-reverse gap-3">
                    <View className="flex-1">
                        <Text className="mb-2 text-right text-gray-700 font-cairo-semibold">
                            الحد الأدنى للطلب *
                        </Text>
                        <TextInput
                            value={minOrderQty}
                            onChangeText={setMinOrderQty}
                            placeholder="مثال: 10"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="numeric"
                            className="p-3 text-right bg-white rounded-2xl border border-gray-200"
                            style={{ fontFamily: 'Cairo-Regular' }}
                        />
                    </View>
                    <View className="flex-1">
                        <Text className="mb-2 text-right text-gray-700 font-cairo-semibold">
                            الحد الأقصى للطلب (اختياري)
                        </Text>
                        <TextInput
                            value={maxOrderQty}
                            onChangeText={setMaxOrderQty}
                            placeholder="مثال: 50"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="numeric"
                            className="p-3 text-right bg-white rounded-2xl border border-gray-200"
                            style={{ fontFamily: 'Cairo-Regular' }}
                        />
                    </View>
                </View>
            </SectionCard>
        </>
    );

    const renderExtrasStep = () => {
        const unitLabel = UNITS.find(option => option.value === unit)?.label || unit || '';
        const selectedFarmName = selectedFarm
            ? selectedFarm?.name || `مزرعة #${selectedFarm?.farmLandId || selectedFarm?.id || selectedFarm?.farmId}`
            : '';
        const selectedCropName = selectedCrop
            ? selectedCrop?.name || selectedCrop?.product?.nameAr || selectedCrop?.product?.nameEn
            : '';
        const summaryRows = [
            selectedFarmName ? { label: 'المزرعة', value: selectedFarmName } : null,
            selectedCropName ? { label: 'المحصول', value: selectedCropName } : null,
            unitPrice ? { label: 'السعر للوحدة', value: unit ? `${unitPrice} / ${unitLabel}` : unitPrice } : null,
            availableQty ? { label: 'الكمية المتاحة', value: `${availableQty} ${unitLabel}` } : null,
            minOrderQty ? { label: 'الحد الأدنى', value: `${minOrderQty} ${unitLabel}` } : null,
            maxOrderQty ? { label: 'الحد الأقصى', value: `${maxOrderQty} ${unitLabel}` } : null,
            location ? { label: 'الموقع', value: location } : null,
        ].filter(Boolean) as { label: string; value: string }[];

        return (
            <>
                <SectionCard
                    title="التفاصيل الإضافية"
                    subtitle="أضف معلومات تساعد المشترين"
                    badge="الخطوة ٣"
                >
                    <Text className="mb-2 text-right text-gray-700 font-cairo-semibold">
                        الموقع (اختياري)
                    </Text>
                    <TextInput
                        value={location}
                        onChangeText={setLocation}
                        placeholder="مثال: دمشق"
                        placeholderTextColor="#9CA3AF"
                        className="p-3 text-right bg-white rounded-2xl border border-gray-200"
                        style={{ fontFamily: 'Cairo-Regular' }}
                    />
                </SectionCard>

                <SectionCard
                    title="صور المنتج"
                    subtitle="اعرض منتجك بشكل أوضح"
                    badge="الخطوة ٣"
                >
                    <View className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
                        <ImageUploader
                            maxImages={10}
                            autoUpload={true}
                            buttonLabel="اختر صور المنتج"
                            onImagesUploaded={(urls) => {
                                setImageUrls(urls);
                            }}
                            initialImages={imageUrls}
                        />
                        <Text className="mt-3 text-xs text-right text-gray-500 font-cairo">
                            يمكنك إضافة صور للمنتج لجذب المزيد من المشترين.
                        </Text>
                    </View>
                </SectionCard>

                {summaryRows.length > 0 && (
                    <SectionCard
                        title="مراجعة سريعة"
                        subtitle="تأكد من التفاصيل قبل الإرسال"
                    >
                        {summaryRows.map((row, index) => (
                            <View
                                key={`${row.label}-${index}`}
                                className={`flex-row-reverse items-center justify-between py-3 ${index < summaryRows.length - 1 ? 'border-b border-gray-100' : ''
                                    }`}
                            >
                                <Text className="text-sm text-gray-500 font-cairo">
                                    {row.label}
                                </Text>
                                <Text className="flex-1 mr-4 text-base text-right text-gray-900 font-cairo-bold">
                                    {row.value}
                                </Text>
                            </View>
                        ))}
                    </SectionCard>
                )}
            </>
        );
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 0:
                return (
                    <>
                        {renderFarmSelection()}
                        {renderCropSelection()}
                    </>
                );
            case 1:
                return renderDetailsStep();
            default:
                return renderExtrasStep();
        }
    };

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View className="flex-1 bg-gray-50">
                <View className="px-5 pt-14 pb-12 bg-green-600 rounded-b-3xl shadow-md">
                    <View className="flex-row-reverse justify-between items-center">
                        <View className="flex-1 items-end">
                            <Text className="text-2xl text-white font-cairo-bold">
                                إنشاء قائمة بيع مباشرة
                            </Text>
                            <Text className="mt-2 text-sm text-right text-emerald-100 font-cairo">
                                اتبع الخطوات البسيطة لإضافة تفاصيل عرضك
                            </Text>
                        </View>
                        <Pressable onPress={() => router.back()} className="p-2 rounded-full bg-white/15">
                            <Ionicons name="arrow-forward" size={22} color="#fff" />
                        </Pressable>
                    </View>
                    <View className="px-4 py-3 mt-4 rounded-2xl border border-white/30 bg-white/10">
                        <Text className="text-sm text-white font-cairo">
                            الخطوة {currentStep + 1} من {totalSteps}
                        </Text>
                        <Text className="text-xs text-emerald-50 font-cairo">
                            يمكنك الرجوع لتعديل أي معلومة قبل التأكيد
                        </Text>
                    </View>
                </View>

                <View className="flex-1 -mt-10">
                    <ScrollView
                        className="flex-1"
                        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }}
                        showsVerticalScrollIndicator={false}
                    >
                        {renderStepProgress()}

                        {loading && (
                            <View className="flex-row-reverse gap-2 items-center px-4 py-3 mb-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                                <ActivityIndicator color="#16A34A" />
                                <Text className="text-sm text-emerald-700 font-cairo">
                                    جاري إرسال البيانات...
                                </Text>
                            </View>
                        )}

                        {!!error && (
                            <View className="px-4 py-3 mb-4 bg-red-50 rounded-2xl border border-red-200">
                                <Text className="text-sm text-red-700 font-cairo">
                                    {error}
                                </Text>
                            </View>
                        )}

                        {renderStepContent()}
                    </ScrollView>
                </View>

                <View className="flex-row-reverse gap-3 items-center px-5 pt-4 pb-6 bg-white border-t border-gray-100">
                    {currentStep > 0 && (
                        <Pressable
                            onPress={handleSecondaryAction}
                            disabled={loading}
                            className={`rounded-2xl border border-gray-200 px-6 py-3 ${loading ? 'opacity-50' : 'opacity-100'
                                }`}
                        >
                            <Text className="text-sm text-gray-700 font-cairo-bold">
                                السابق
                            </Text>
                        </Pressable>
                    )}
                    <Pressable
                        onPress={handlePrimaryAction}
                        disabled={loading}
                        className={`flex-1 rounded-2xl py-3 ${loading ? 'bg-gray-400' : 'bg-green-600'
                            }`}
                    >
                        <Text className="text-lg text-center text-white font-cairo-bold">
                            {primaryActionLabel}
                        </Text>
                    </Pressable>
                </View>
            </View>
        </>
    );
}


