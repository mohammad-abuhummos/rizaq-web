import { BottomSheetSelect } from '@/components/ui/bottom-sheet-select';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { useUserPermissions } from "@/hooks/useUserPermissions";
import type { Product } from '@/services/product';
import { listProducts } from '@/services/product';
import { createTender } from '@/services/tender';
import { getAuthUser } from '@/storage/auth-storage';
import type { CreateTenderDto } from '@/types/tender';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, LayoutChangeEvent, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

export default function CreateTenderScreen() {
    const { canCreateTender, loading: permsLoading } = useUserPermissions();
    const scrollViewRef = useRef<ScrollView>(null);
    const fieldLayouts = useRef<Partial<Record<keyof CreateTenderDto, number>>>({});

    useEffect(() => {
        if (!permsLoading && !canCreateTender) {
            Alert.alert("غير مصرح", "ليس لديك صلاحية لإنشاء مناقصة", [
                { text: "حسناً", onPress: () => router.back() },
            ]);
        }
    }, [canCreateTender, permsLoading]);

    const [form, setForm] = useState<CreateTenderDto>({
        title: '',
        description: '',
        productId: 0,
        cropName: '',
        quantity: 0,
        unit: '',
        maxBudget: undefined,
        deliveryFrom: new Date().toISOString(),
        deliveryTo: new Date(Date.now() + 86400000).toISOString(),
        deliveryLocation: '',
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 86400000).toISOString(),
        imageUrls: [],
    });

    // Validation State
    const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof CreateTenderDto, string>>>({});

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(true);

    type DatePickerField = 'deliveryFrom' | 'deliveryTo' | 'startTime' | 'endTime' | null;
    const [showDatePicker, setShowDatePicker] = useState<DatePickerField>(null);

    // Dates State
    const [deliveryFromDate, setDeliveryFromDate] = useState<Date>(new Date());
    const [deliveryToDate, setDeliveryToDate] = useState<Date>(new Date(Date.now() + 86400000));
    const [startTimeDate, setStartTimeDate] = useState<Date>(new Date());
    const [endTimeDate, setEndTimeDate] = useState<Date>(new Date(Date.now() + 86400000));

    useEffect(() => {
        (async () => {
            try {
                setLoadingProducts(true);
                const res = await listProducts();
                const list = (res as any)?.data || (res as any) || [];
                setProducts(Array.isArray(list) ? list : []);
            } catch (e: any) {
                setError(e?.message || 'فشل في تحميل المنتجات');
            } finally {
                setLoadingProducts(false);
            }
        })();
    }, []);

    const onChange = (key: keyof CreateTenderDto, value: string) => {
        setForm((f) => ({ ...f, [key]: value }));
        // Clear error when user types
        if (fieldErrors[key]) {
            setFieldErrors(prev => ({ ...prev, [key]: undefined }));
        }
    };

    const onNumber = (key: keyof CreateTenderDto, value: string) => {
        const num = Number(value);
        setForm((f) => ({ ...f, [key]: (isNaN(num) ? 0 : num) as any }));
        if (fieldErrors[key]) {
            setFieldErrors(prev => ({ ...prev, [key]: undefined }));
        }
    };

    const handleDateChange = (field: Exclude<DatePickerField, null>, event: any, selectedDate?: Date) => {
        if (event.type === 'set' && selectedDate) {
            if (field === 'deliveryFrom') setDeliveryFromDate(selectedDate);
            else if (field === 'deliveryTo') setDeliveryToDate(selectedDate);
            else if (field === 'startTime') setStartTimeDate(selectedDate);
            else if (field === 'endTime') setEndTimeDate(selectedDate);
        }
        if (Platform.OS === 'ios' && event.type === 'dismissed') {
            setShowDatePicker(null);
        }
    };

    const openAndroidDateTimePicker = (field: Exclude<DatePickerField, null>) => {
        const currentValue =
            field === 'deliveryFrom' ? deliveryFromDate :
                field === 'deliveryTo' ? deliveryToDate :
                    field === 'startTime' ? startTimeDate :
                        endTimeDate;

        let minimumDate = new Date();
        if (field === 'deliveryTo') minimumDate = deliveryFromDate;
        if (field === 'endTime') minimumDate = startTimeDate;

        DateTimePickerAndroid.open({
            value: currentValue,
            mode: 'date',
            minimumDate: minimumDate,
            onChange: (event, selectedDate) => {
                if (event.type !== 'set' || !selectedDate) return;
                const datePart = selectedDate;
                DateTimePickerAndroid.open({
                    value: currentValue,
                    mode: 'time',
                    is24Hour: true,
                    onChange: (event2, selectedTime) => {
                        if (event2.type !== 'set' || !selectedTime) return;
                        const merged = new Date(datePart);
                        merged.setHours(selectedTime.getHours());
                        merged.setMinutes(selectedTime.getMinutes());
                        merged.setSeconds(0);
                        merged.setMilliseconds(0);
                        if (field === 'deliveryFrom') setDeliveryFromDate(merged);
                        else if (field === 'deliveryTo') setDeliveryToDate(merged);
                        else if (field === 'startTime') setStartTimeDate(merged);
                        else setEndTimeDate(merged);
                    },
                });
            },
        });
    };

    const formatDateTime = (date: Date) => {
        return date.toLocaleString('ar-EG', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    const handleFieldLayout = (field: keyof CreateTenderDto) => (event: LayoutChangeEvent) => {
        fieldLayouts.current[field] = event.nativeEvent.layout.y;
    };

    const scrollToField = (field: keyof CreateTenderDto) => {
        const position = fieldLayouts.current[field];
        if (typeof position === 'number' && scrollViewRef.current) {
            scrollViewRef.current.scrollTo({
                y: Math.max(position - 50, 0), // Scroll a bit above the field
                animated: true
            });
        }
    };

    const validate = (): boolean => {
        const errors: Partial<Record<keyof CreateTenderDto, string>> = {};

        // Define field order for scrolling priority
        const fieldOrder: (keyof CreateTenderDto)[] = [
            'productId',
            'title',
            'description',
            'quantity',
            'unit',
            'maxBudget',
            'deliveryLocation',
            'deliveryFrom',
            'deliveryTo'
        ];

        if (!form.productId) errors.productId = 'يرجى اختيار المنتج';
        if (!form.title) errors.title = 'يرجى إدخال العنوان';
        if (!form.description) errors.description = 'يرجى إدخال الوصف';
        if (!form.quantity) errors.quantity = 'يرجى إدخال الكمية';
        if (!form.unit) errors.unit = 'يرجى إدخال الوحدة';
        if (!form.maxBudget) errors.maxBudget = 'يرجى إدخال الميزانية';
        if (!form.deliveryLocation) errors.deliveryLocation = 'يرجى إدخال موقع التسليم';

        // Dates are always set in state, but logic check is good
        // (deliveryFrom/To are dates now, so simple check might be redundant if defaulting to now)

        setFieldErrors(errors);

        if (Object.keys(errors).length > 0) {
            // Find the first field with an error based on the UI order
            const firstErrorField = fieldOrder.find(field => errors[field]);
            if (firstErrorField) {
                scrollToField(firstErrorField);
            }
            return false;
        }

        return true;
    };

    const submit = async () => {
        if (!validate()) {
            return;
        }

        if (deliveryToDate <= deliveryFromDate) {
            Alert.alert('وقت غير صالح', 'يجب أن يكون وقت نهاية التسليم بعد وقت البداية');
            return;
        }

        if (endTimeDate <= startTimeDate) {
            Alert.alert('وقت غير صالح', 'يجب أن يكون وقت نهاية المناقصة بعد وقت البداية');
            return;
        }
        setSubmitting(true);
        setError(null);
        try {
            const auth = await getAuthUser<{ userId?: number }>();
            const createdBy = auth?.userId;

            const payload: any = {
                ...form,
                deliveryFrom: deliveryFromDate.toISOString(),
                deliveryTo: deliveryToDate.toISOString(),
                startTime: startTimeDate.toISOString(),
                endTime: endTimeDate.toISOString(),
            };

            const res = await createTender(createdBy, payload);
            const tender = (res as any)?.data ?? res;
            Alert.alert('نجح', 'تم إنشاء المناقصة');
            const id = (tender as any)?.tenderId || (tender as any)?.id;
            if (id) router.replace({ pathname: '/tenders/[id]', params: { id: String(id) } });
            else router.back();
        } catch (e: any) {
            const detail = e?.detail || e?.response?.error?.detail || e?.response?.detail || e?.message;
            setError(detail || 'فشل في إنشاء المناقصة');
        } finally {
            setSubmitting(false);
        }
    };

    const productOptions = products.map(p => ({
        label: p.nameAr || p.nameEn || `#${p.productId}`,
        value: p.productId,
        description: p.description || undefined
    }));

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View style={{ flex: 1, backgroundColor: 'white' }}>
                {/* Header */}
                <View style={{
                    paddingHorizontal: 16,
                    paddingTop: 48,
                    paddingBottom: 16,
                    backgroundColor: '#16A34A',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                    elevation: 3,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Pressable onPress={() => router.back()} style={{ padding: 8, marginRight: 12 }}>
                            <Ionicons name="arrow-forward" size={24} color="white" />
                        </Pressable>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 24, color: 'white', fontFamily: 'Cairo-Bold', textAlign: 'left' }}>
                                إنشاء مناقصة جديدة
                            </Text>
                            <Text style={{ fontSize: 14, color: '#dcfce7', marginTop: 4, fontFamily: 'Cairo-Regular', textAlign: 'left' }}>
                                املأ بيانات المناقصة والصور
                            </Text>
                        </View>
                    </View>
                </View>

                <ScrollView ref={scrollViewRef} contentContainerStyle={{ padding: 16, paddingBottom: 80 }}>
                    {/* Error */}
                    {!!error && (
                        <View style={{ padding: 12, marginBottom: 12, backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca', borderRadius: 12 }}>
                            <Text style={{ color: '#b91c1c', fontFamily: 'Cairo-Regular', textAlign: 'left' }}>{error}</Text>
                        </View>
                    )}

                    {/* Step 1: Product */}
                    <View style={{ marginBottom: 24 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <View style={{ justifyContent: 'center', alignItems: 'center', marginLeft: 8, width: 32, height: 32, backgroundColor: '#16A34A', borderRadius: 16 }}>
                                <Text style={{ color: 'white', fontFamily: 'Cairo-Bold' }}>١</Text>
                            </View>
                            <Text style={{ fontSize: 18, color: '#1f2937', fontFamily: 'Cairo-SemiBold', textAlign: 'left' }}>
                                تفاصيل المنتج *
                            </Text>
                        </View>

                        {loadingProducts ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
                                <Text style={{ marginRight: 8, fontFamily: 'Cairo-Regular', color: '#4b5563' }}>جاري التحميل...</Text>
                                <ActivityIndicator color="#16A34A" />
                            </View>
                        ) : (
                            <View style={{ gap: 12 }}>
                                <View onLayout={handleFieldLayout('productId')}>
                                    <BottomSheetSelect
                                        label="المنتج *"
                                        placeholder="اختر المنتج"
                                        value={form.productId || null}
                                        options={productOptions}
                                        onChange={(val) => {
                                            setForm(f => ({ ...f, productId: Number(val) }));
                                            if (fieldErrors.productId) setFieldErrors(prev => ({ ...prev, productId: undefined }));
                                        }}
                                        searchable
                                        required
                                        error={fieldErrors.productId}
                                    />
                                </View>

                                <LabeledInput
                                    label="اسم المحصول (اختياري)"
                                    value={form.cropName || ''}
                                    onChangeText={(v) => onChange('cropName', v)}
                                    placeholder="أدخل اسم المحصول"
                                    error={fieldErrors.cropName} // Likely not needed if optional, but kept for consistency
                                />
                            </View>
                        )}
                    </View>

                    {/* Step 2: Details */}
                    <View style={{ marginBottom: 24 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <View style={{ justifyContent: 'center', alignItems: 'center', marginLeft: 8, width: 32, height: 32, backgroundColor: '#ea580c', borderRadius: 16 }}>
                                <Text style={{ color: 'white', fontFamily: 'Cairo-Bold' }}>٢</Text>
                            </View>
                            <Text style={{ fontSize: 18, color: '#1f2937', fontFamily: 'Cairo-SemiBold', textAlign: 'left' }}>
                                تفاصيل المناقصة
                            </Text>
                        </View>

                        <View style={{ gap: 10 }}>
                            <View onLayout={handleFieldLayout('title')}>
                                <LabeledInput
                                    label="العنوان *"
                                    value={form.title || ''}
                                    onChangeText={(v) => onChange('title', v)}
                                    error={fieldErrors.title}
                                />
                            </View>

                            <View onLayout={handleFieldLayout('description')}>
                                <LabeledInput
                                    label="الوصف *"
                                    value={form.description || ''}
                                    onChangeText={(v) => onChange('description', v)}
                                    multiline
                                    error={fieldErrors.description}
                                />
                            </View>

                            <View onLayout={handleFieldLayout('quantity')}>
                                <LabeledInput
                                    label="الكمية *"
                                    value={String(form.quantity || 0)}
                                    keyboardType="numeric"
                                    onChangeText={(v) => onNumber('quantity', v)}
                                    error={fieldErrors.quantity}
                                />
                            </View>

                            <View onLayout={handleFieldLayout('unit')}>
                                <LabeledInput
                                    label="الوحدة *"
                                    value={form.unit || ''}
                                    onChangeText={(v) => onChange('unit', v)}
                                    error={fieldErrors.unit}
                                />
                            </View>

                            <View onLayout={handleFieldLayout('maxBudget')}>
                                <LabeledInput
                                    label="الميزانية القصوى *"
                                    value={form.maxBudget != null ? String(form.maxBudget) : ''}
                                    keyboardType="numeric"
                                    onChangeText={(v) => onNumber('maxBudget', v)}
                                    error={fieldErrors.maxBudget}
                                />
                            </View>

                            <View onLayout={handleFieldLayout('deliveryLocation')}>
                                <LabeledInput
                                    label="عنوان التسليم التفصيلي *"
                                    value={form.deliveryLocation || ''}
                                    onChangeText={(v) => onChange('deliveryLocation', v)}
                                    error={fieldErrors.deliveryLocation}
                                />
                            </View>

                            {/* Delivery From (Date) */}
                            <View onLayout={handleFieldLayout('deliveryFrom')}>
                                <Text style={{ marginBottom: 6, fontWeight: '600', textAlign: 'left', fontFamily: 'Cairo-SemiBold' }}>التسليم من *</Text>
                                <Pressable
                                    onPress={() => (Platform.OS === 'android' ? openAndroidDateTimePicker('deliveryFrom') : setShowDatePicker('deliveryFrom'))}
                                    style={{ borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                                >
                                    <Text style={{ color: '#16A34A', fontFamily: 'Cairo-SemiBold' }}>تغيير</Text>
                                    <Text style={{ color: '#1f2937', fontFamily: 'Cairo-Regular' }}>{formatDateTime(deliveryFromDate)}</Text>
                                </Pressable>
                            </View>

                            {/* Delivery To (Date) */}
                            <View onLayout={handleFieldLayout('deliveryTo')}>
                                <Text style={{ marginBottom: 6, fontWeight: '600', textAlign: 'left', fontFamily: 'Cairo-SemiBold' }}>التسليم إلى *</Text>
                                <Pressable
                                    onPress={() => (Platform.OS === 'android' ? openAndroidDateTimePicker('deliveryTo') : setShowDatePicker('deliveryTo'))}
                                    style={{ borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                                >
                                    <Text style={{ color: '#16A34A', fontFamily: 'Cairo-SemiBold' }}>تغيير</Text>
                                    <Text style={{ color: '#1f2937', fontFamily: 'Cairo-Regular' }}>{formatDateTime(deliveryToDate)}</Text>
                                </Pressable>
                            </View>

                            {/* Start Time */}
                            <View>
                                <Text style={{ marginBottom: 6, fontWeight: '600', textAlign: 'left', fontFamily: 'Cairo-SemiBold' }}>بدء المناقصة *</Text>
                                <Pressable
                                    onPress={() => (Platform.OS === 'android' ? openAndroidDateTimePicker('startTime') : setShowDatePicker('startTime'))}
                                    style={{ borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                                >
                                    <Text style={{ color: '#16A34A', fontFamily: 'Cairo-SemiBold' }}>تغيير</Text>
                                    <Text style={{ color: '#1f2937', fontFamily: 'Cairo-Regular' }}>{formatDateTime(startTimeDate)}</Text>
                                </Pressable>
                            </View>

                            {/* End Time */}
                            <View>
                                <Text style={{ marginBottom: 6, fontWeight: '600', textAlign: 'left', fontFamily: 'Cairo-SemiBold' }}>نهاية المناقصة *</Text>
                                <Pressable
                                    onPress={() => (Platform.OS === 'android' ? openAndroidDateTimePicker('endTime') : setShowDatePicker('endTime'))}
                                    style={{ borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                                >
                                    <Text style={{ color: '#16A34A', fontFamily: 'Cairo-SemiBold' }}>تغيير</Text>
                                    <Text style={{ color: '#1f2937', fontFamily: 'Cairo-Regular' }}>{formatDateTime(endTimeDate)}</Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>

                    {/* Step 3: Images */}
                    <View style={{ marginBottom: 24 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <View style={{ justifyContent: 'center', alignItems: 'center', marginLeft: 8, width: 32, height: 32, backgroundColor: '#6b7280', borderRadius: 16 }}>
                                <Text style={{ color: 'white', fontFamily: 'Cairo-Bold' }}>٣</Text>
                            </View>
                            <Text style={{ fontSize: 18, color: '#1f2937', fontFamily: 'Cairo-SemiBold', textAlign: 'left' }}>
                                صور المناقصة
                            </Text>
                        </View>

                        <ImageUploader
                            maxImages={5}
                            onImagesUploaded={(urls) => setForm(f => ({ ...f, imageUrls: urls }))}
                            buttonLabel="إضافة صور"
                        />
                    </View>

                    <Pressable disabled={submitting} onPress={submit} style={{ marginTop: 8, backgroundColor: submitting ? '#9CA3AF' : '#16A34A', paddingVertical: 14, borderRadius: 12, alignItems: 'center', elevation: 3 }}>
                        <Text style={{ color: '#fff', fontWeight: '700', fontFamily: 'Cairo-Bold' }}>{submitting ? 'جاري الإرسال…' : 'إنشاء المناقصة'}</Text>
                    </Pressable>
                </ScrollView>

                {/* Date/Time Pickers (iOS inline only) */}
                {Platform.OS === 'ios' && showDatePicker === 'startTime' && (
                    <DateTimePicker
                        key="startTime"
                        value={startTimeDate}
                        mode="datetime"
                        display="spinner"
                        onChange={(event: any, date?: Date) => handleDateChange('startTime', event, date)}
                        minimumDate={new Date()}
                    />
                )}
                {Platform.OS === 'ios' && showDatePicker === 'endTime' && (
                    <DateTimePicker
                        key="endTime"
                        value={endTimeDate}
                        mode="datetime"
                        display="spinner"
                        onChange={(event: any, date?: Date) => handleDateChange('endTime', event, date)}
                        minimumDate={startTimeDate}
                    />
                )}
                {Platform.OS === 'ios' && showDatePicker === 'deliveryFrom' && (
                    <DateTimePicker
                        key="deliveryFrom"
                        value={deliveryFromDate}
                        mode="datetime"
                        display="spinner"
                        onChange={(event: any, date?: Date) => handleDateChange('deliveryFrom', event, date)}
                        minimumDate={new Date()}
                    />
                )}
                {Platform.OS === 'ios' && showDatePicker === 'deliveryTo' && (
                    <DateTimePicker
                        key="deliveryTo"
                        value={deliveryToDate}
                        mode="datetime"
                        display="spinner"
                        onChange={(event: any, date?: Date) => handleDateChange('deliveryTo', event, date)}
                        minimumDate={deliveryFromDate}
                    />
                )}

                {/* Bottom Toast Error */}
                {!!error && (
                    <View
                        style={{
                            position: 'absolute', left: 16, right: 16, bottom: 24,
                            backgroundColor: '#fef2f2', borderRadius: 12, borderWidth: 1, borderColor: '#fecaca',
                            paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center',
                            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 6,
                        }}
                    >
                        <Text style={{ flex: 1, color: '#b91c1c', textAlign: 'left', fontFamily: 'Cairo-Regular' }}>{error}</Text>
                        <Pressable onPress={() => setError(null)} style={{ padding: 8, marginLeft: 8 }}>
                            <Ionicons name="close" size={20} color="#b91c1c" />
                        </Pressable>
                    </View>
                )}
            </View>
        </>
    );
}

function LabeledInput({ label, multiline, error, ...props }: { label: string; value: string; onChangeText: (v: string) => void; keyboardType?: any; multiline?: boolean; placeholder?: string; error?: string }) {
    return (
        <View>
            <Text style={{ marginBottom: 6, fontWeight: '600', textAlign: 'left', fontFamily: 'Cairo-SemiBold' }}>{label}</Text>
            <TextInput
                {...props}
                multiline={multiline}
                textAlign="left"
                style={{
                    borderWidth: 1,
                    borderColor: error ? '#ef4444' : '#e5e7eb',
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: multiline ? 10 : 8,
                    backgroundColor: '#fff',
                    textAlign: 'left',
                    fontFamily: 'Cairo-Regular'
                }}
                placeholder={props.placeholder || label}
            />
            {!!error && (
                <Text style={{ color: '#ef4444', fontSize: 12, marginTop: 4, fontFamily: 'Cairo-Regular', textAlign: 'left' }}>
                    {error}
                </Text>
            )}
        </View>
    );
}
