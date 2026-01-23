import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Product } from '@/services/product';
import { listProducts } from '@/services/product';
import { fetchTransportRegions, startNegotiationTransportPrice } from '@/services/transport-prices';

export default function NegotiationScreen() {
    const insets = useSafeAreaInsets();
    const [regions, setRegions] = useState<string[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loadingRegions, setLoadingRegions] = useState<boolean>(false);
    const [loadingProducts, setLoadingProducts] = useState<boolean>(false);
    const [submitting, setSubmitting] = useState(false);

    // Form fields
    const [fromRegion, setFromRegion] = useState<string>('');
    const [toRegion, setToRegion] = useState<string>('');
    const [requestId, setRequestId] = useState<string>('');
    const [distanceKm, setDistanceKm] = useState<string>('');
    const [weightKg, setWeightKg] = useState<string>('');
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

    // Dropdowns
    const [openFrom, setOpenFrom] = useState(false);
    const [openTo, setOpenTo] = useState(false);
    const [openProduct, setOpenProduct] = useState(false);

    // Result
    const [result, setResult] = useState<string>('');
    const [success, setSuccess] = useState(false);

    // Animations
    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(50));

    useEffect(() => {
        loadData();
        // Entrance animation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const loadData = async () => {
        try {
            setLoadingRegions(true);
            const res = await fetchTransportRegions();
            const list = (res as any)?.data || (res as any) || [];
            setRegions(Array.isArray(list) ? list : []);
        } catch (e: any) {
            console.log('Error loading regions:', e);
        } finally {
            setLoadingRegions(false);
        }

        try {
            setLoadingProducts(true);
            const pres = await listProducts();
            const plist = (pres as any)?.data || (pres as any) || [];
            setProducts(Array.isArray(plist) ? plist : []);
        } catch (e: any) {
            Alert.alert('خطأ', e?.message || 'فشل تحميل المنتجات');
        } finally {
            setLoadingProducts(false);
        }
    };

    const selectedProduct = selectedProductId
        ? products.find((p) => p.productId === selectedProductId)
        : undefined;

    const productDisplay = (p: Product) =>
        p.nameAr || p.nameEn ? `${p.nameAr || ''}${p.nameAr && p.nameEn ? ' | ' : ''}${p.nameEn || ''}` : `#${p.productId}`;

    const validateForm = (): boolean => {
        if (!fromRegion) {
            Alert.alert('حقل مطلوب', 'الرجاء اختيار منطقة الانطلاق');
            return false;
        }
        if (!toRegion) {
            Alert.alert('حقل مطلوب', 'الرجاء اختيار منطقة الوصول');
            return false;
        }
        if (fromRegion === toRegion) {
            Alert.alert('خطأ', 'منطقة الانطلاق والوصول لا يمكن أن تكون نفسها');
            return false;
        }
        return true;
    };

    const onStartNegotiation = async () => {
        if (!validateForm()) return;

        try {
            setSubmitting(true);
            setResult('');
            setSuccess(false);

            const dto = {
                requestId: requestId ? Number(requestId) : undefined,
                fromRegion,
                toRegion,
                distanceKm: distanceKm ? Number(distanceKm) : undefined,
                productType: selectedProduct
                    ? selectedProduct.nameAr || selectedProduct.nameEn || undefined
                    : undefined,
                weightKg: weightKg ? Number(weightKg) : undefined,
            };

            const res = await startNegotiationTransportPrice(dto);
            const data = (res as any)?.data ?? res;
            const msg =
                data && typeof data === 'object' && 'message' in data
                    ? (data as any).message
                    : JSON.stringify(data);
            setResult(String(msg));
            setSuccess(true);
            
            // Show success message
            Alert.alert(
                'تم بنجاح',
                'تم إرسال طلب المفاوضة. ستتلقى عروضاً من شركات النقل قريباً.',
                [
                    {
                        text: 'عرض العروض',
                        onPress: () => router.push('/requests' as any),
                    },
                    { text: 'حسناً', style: 'cancel' },
                ]
            );
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.message ||
                e?.message ||
                'فشل بدء المفاوضة';
            setResult(String(msg));
            setSuccess(false);
            Alert.alert('خطأ', msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View className="flex-1 bg-gray-50">
                {/* Header */}
                <View
                    className="bg-gradient-to-br from-orange-500 to-orange-600 px-4 pb-6 shadow-lg"
                    style={{ paddingTop: insets.top + 16, backgroundColor: '#f97316' }}
                >
                    <View className="flex-row items-center justify-between mb-4">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-10 h-10 items-center justify-center bg-white/20 rounded-xl"
                        >
                            <Ionicons name="chevron-forward" size={24} color="white" />
                        </TouchableOpacity>
                        <View className="flex-1 items-end mr-3">
                            <Text className="text-2xl font-cairo-bold text-white">ابدأ المفاوضة</Text>
                            <Text className="text-sm font-cairo text-white/90 mt-0.5">
                                احصل على عروض من عدة شركات نقل
                            </Text>
                        </View>
                    </View>

                    {/* Stats Cards */}
                    <View className="flex-row gap-3">
                        <View className="flex-1 bg-white/20 rounded-xl p-3 backdrop-blur">
                            <View className="flex-row items-center mb-1">
                                <Ionicons name="people" size={18} color="white" style={{ marginLeft: 4 }} />
                                <Text className="text-xs font-cairo text-white/80">شركات متاحة</Text>
                            </View>
                            <Text className="text-xl font-cairo-bold text-white">50+</Text>
                        </View>
                        <View className="flex-1 bg-white/20 rounded-xl p-3 backdrop-blur">
                            <View className="flex-row items-center mb-1">
                                <Ionicons name="time" size={18} color="white" style={{ marginLeft: 4 }} />
                                <Text className="text-xs font-cairo text-white/80">وقت الاستجابة</Text>
                            </View>
                            <Text className="text-xl font-cairo-bold text-white">24 ساعة</Text>
                        </View>
                        <View className="flex-1 bg-white/20 rounded-xl p-3 backdrop-blur">
                            <View className="flex-row items-center mb-1">
                                <Ionicons name="trending-down" size={18} color="white" style={{ marginLeft: 4 }} />
                                <Text className="text-xs font-cairo text-white/80">وفّر حتى</Text>
                            </View>
                            <Text className="text-xl font-cairo-bold text-white">30%</Text>
                        </View>
                    </View>
                </View>

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 }}
                    showsVerticalScrollIndicator={false}
                >
                    {/* How it Works */}
                    <Animated.View
                        style={{
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        }}
                        className="bg-white rounded-2xl p-5 mb-4 shadow-sm border border-gray-100"
                    >
                        <View className="flex-row items-center mb-3">
                            <View className="w-10 h-10 bg-orange-100 rounded-xl items-center justify-center ml-3">
                                <Ionicons name="information-circle" size={22} color="#f97316" />
                            </View>
                            <Text className="text-lg font-cairo-bold text-gray-800">كيف تعمل المفاوضة؟</Text>
                        </View>

                        <View className="space-y-3">
                            <View className="flex-row items-start">
                                <View className="w-8 h-8 bg-green-100 rounded-full items-center justify-center ml-3 mt-0.5">
                                    <Text className="text-sm font-cairo-bold text-green-700">1</Text>
                                </View>
                                <View className="flex-1">
                                    <Text className="text-sm font-cairo-semibold text-gray-800">املأ معلومات الرحلة</Text>
                                    <Text className="text-xs font-cairo text-gray-600 mt-0.5">
                                        أدخل تفاصيل النقل المطلوب
                                    </Text>
                                </View>
                            </View>

                            <View className="flex-row items-start mt-3">
                                <View className="w-8 h-8 bg-blue-100 rounded-full items-center justify-center ml-3 mt-0.5">
                                    <Text className="text-sm font-cairo-bold text-blue-700">2</Text>
                                </View>
                                <View className="flex-1">
                                    <Text className="text-sm font-cairo-semibold text-gray-800">استقبل العروض</Text>
                                    <Text className="text-xs font-cairo text-gray-600 mt-0.5">
                                        الشركات ترسل عروض أسعارها
                                    </Text>
                                </View>
                            </View>

                            <View className="flex-row items-start mt-3">
                                <View className="w-8 h-8 bg-orange-100 rounded-full items-center justify-center ml-3 mt-0.5">
                                    <Text className="text-sm font-cairo-bold text-orange-700">3</Text>
                                </View>
                                <View className="flex-1">
                                    <Text className="text-sm font-cairo-semibold text-gray-800">اختر الأفضل</Text>
                                    <Text className="text-xs font-cairo text-gray-600 mt-0.5">
                                        قارن واختر العرض المناسب
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </Animated.View>

                    {/* Form Section */}
                    <Animated.View
                        style={{
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        }}
                        className="bg-white rounded-2xl p-5 mb-4 shadow-sm border border-gray-100"
                    >
                        <View className="flex-row items-center mb-4">
                            <View className="w-10 h-10 bg-green-100 rounded-xl items-center justify-center ml-3">
                                <Ionicons name="document-text" size={20} color="#1b6b2f" />
                            </View>
                            <Text className="text-lg font-cairo-bold text-gray-800">معلومات الطلب</Text>
                        </View>

                        {/* From Region */}
                        <View className="mb-4">
                            <Text className="text-sm font-cairo-semibold text-gray-700 mb-2">من محافظة *</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    setOpenFrom(!openFrom);
                                    setOpenTo(false);
                                    setOpenProduct(false);
                                }}
                                className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white flex-row items-center justify-between"
                            >
                                <Text
                                    className={`text-base font-cairo ${fromRegion ? 'text-gray-800' : 'text-gray-400'
                                        }`}
                                >
                                    {fromRegion || (loadingRegions ? 'جاري التحميل...' : 'اختر المنطقة')}
                                </Text>
                                <Ionicons
                                    name={openFrom ? 'chevron-up' : 'chevron-down'}
                                    size={20}
                                    color="#6b7280"
                                />
                            </TouchableOpacity>
                            {openFrom && regions.length > 0 && (
                                <View className="border border-gray-200 rounded-xl mt-2 bg-white overflow-hidden" style={{ maxHeight: 240 }}>
                                    <ScrollView nestedScrollEnabled>
                                        {regions.map((region) => (
                                            <TouchableOpacity
                                                key={region}
                                                onPress={() => {
                                                    setFromRegion(region);
                                                    setOpenFrom(false);
                                                }}
                                                className={`px-4 py-3 border-b border-gray-100 ${fromRegion === region ? 'bg-green-50' : ''
                                                    }`}
                                            >
                                                <Text
                                                    className={`text-base font-cairo ${fromRegion === region
                                                            ? 'text-green-700 font-cairo-semibold'
                                                            : 'text-gray-700'
                                                        }`}
                                                >
                                                    {region}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        {/* To Region */}
                        <View className="mb-4">
                            <Text className="text-sm font-cairo-semibold text-gray-700 mb-2">إلى محافظة *</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    setOpenTo(!openTo);
                                    setOpenFrom(false);
                                    setOpenProduct(false);
                                }}
                                className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white flex-row items-center justify-between"
                            >
                                <Text
                                    className={`text-base font-cairo ${toRegion ? 'text-gray-800' : 'text-gray-400'
                                        }`}
                                >
                                    {toRegion || (loadingRegions ? 'جاري التحميل...' : 'اختر المنطقة')}
                                </Text>
                                <Ionicons name={openTo ? 'chevron-up' : 'chevron-down'} size={20} color="#6b7280" />
                            </TouchableOpacity>
                            {openTo && regions.length > 0 && (
                                <View className="border border-gray-200 rounded-xl mt-2 bg-white overflow-hidden" style={{ maxHeight: 240 }}>
                                    <ScrollView nestedScrollEnabled>
                                        {regions.map((region) => (
                                            <TouchableOpacity
                                                key={region}
                                                onPress={() => {
                                                    setToRegion(region);
                                                    setOpenTo(false);
                                                }}
                                                className={`px-4 py-3 border-b border-gray-100 ${toRegion === region ? 'bg-green-50' : ''
                                                    }`}
                                            >
                                                <Text
                                                    className={`text-base font-cairo ${toRegion === region
                                                            ? 'text-green-700 font-cairo-semibold'
                                                            : 'text-gray-700'
                                                        }`}
                                                >
                                                    {region}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        {/* Product Type */}
                        <View className="mb-4">
                            <View className="flex-row items-center justify-between mb-2">
                                <Text className="text-sm font-cairo-semibold text-gray-700">نوع المنتج</Text>
                                <Text className="text-xs font-cairo text-gray-500">اختياري</Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => {
                                    setOpenProduct(!openProduct);
                                    setOpenFrom(false);
                                    setOpenTo(false);
                                }}
                                className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white flex-row items-center justify-between"
                            >
                                <Text
                                    className={`text-base font-cairo ${selectedProduct ? 'text-gray-800' : 'text-gray-400'
                                        }`}
                                >
                                    {selectedProduct
                                        ? productDisplay(selectedProduct)
                                        : loadingProducts
                                            ? 'جاري التحميل...'
                                            : 'اختر المنتج'}
                                </Text>
                                <Ionicons
                                    name={openProduct ? 'chevron-up' : 'chevron-down'}
                                    size={20}
                                    color="#6b7280"
                                />
                            </TouchableOpacity>
                            {openProduct && products.length > 0 && (
                                <View className="border border-gray-200 rounded-xl mt-2 bg-white overflow-hidden" style={{ maxHeight: 240 }}>
                                    <ScrollView nestedScrollEnabled>
                                        {products.map((product) => (
                                            <TouchableOpacity
                                                key={product.productId}
                                                onPress={() => {
                                                    setSelectedProductId(product.productId);
                                                    setOpenProduct(false);
                                                }}
                                                className={`px-4 py-3 border-b border-gray-100 ${selectedProductId === product.productId ? 'bg-green-50' : ''
                                                    }`}
                                            >
                                                <Text
                                                    className={`text-base font-cairo ${selectedProductId === product.productId
                                                            ? 'text-green-700 font-cairo-semibold'
                                                            : 'text-gray-700'
                                                        }`}
                                                >
                                                    {productDisplay(product)}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        {/* Distance */}
                        <View className="mb-4">
                            <View className="flex-row items-center justify-between mb-2">
                                <Text className="text-sm font-cairo-semibold text-gray-700">المسافة (كم)</Text>
                                <Text className="text-xs font-cairo text-gray-500">اختياري</Text>
                            </View>
                            <View className="border border-gray-300 rounded-xl px-4 bg-white flex-row items-center">
                                <TextInput
                                    value={distanceKm}
                                    onChangeText={setDistanceKm}
                                    placeholder="أدخل المسافة"
                                    placeholderTextColor="#9ca3af"
                                    keyboardType="numeric"
                                    className="flex-1 py-3.5 text-base font-cairo text-gray-800 text-right"
                                />
                                <Ionicons name="speedometer-outline" size={20} color="#6b7280" />
                            </View>
                        </View>

                        {/* Weight */}
                        <View className="mb-4">
                            <View className="flex-row items-center justify-between mb-2">
                                <Text className="text-sm font-cairo-semibold text-gray-700">الوزن (كغ)</Text>
                                <Text className="text-xs font-cairo text-gray-500">اختياري</Text>
                            </View>
                            <View className="border border-gray-300 rounded-xl px-4 bg-white flex-row items-center">
                                <TextInput
                                    value={weightKg}
                                    onChangeText={setWeightKg}
                                    placeholder="أدخل الوزن"
                                    placeholderTextColor="#9ca3af"
                                    keyboardType="numeric"
                                    className="flex-1 py-3.5 text-base font-cairo text-gray-800 text-right"
                                />
                                <Ionicons name="barbell-outline" size={20} color="#6b7280" />
                            </View>
                        </View>

                        {/* Request ID */}
                        <View className="mb-4">
                            <View className="flex-row items-center justify-between mb-2">
                                <Text className="text-sm font-cairo-semibold text-gray-700">رقم الطلب</Text>
                                <Text className="text-xs font-cairo text-gray-500">اختياري</Text>
                            </View>
                            <View className="border border-gray-300 rounded-xl px-4 bg-white flex-row items-center">
                                <TextInput
                                    value={requestId}
                                    onChangeText={setRequestId}
                                    placeholder="أدخل رقم الطلب"
                                    placeholderTextColor="#9ca3af"
                                    keyboardType="numeric"
                                    className="flex-1 py-3.5 text-base font-cairo text-gray-800 text-right"
                                />
                                <Ionicons name="receipt-outline" size={20} color="#6b7280" />
                            </View>
                        </View>
                    </Animated.View>

                    {/* Result */}
                    {result && (
                        <Animated.View
                            style={{
                                opacity: fadeAnim,
                            }}
                            className={`rounded-2xl p-4 mb-4 border ${success
                                    ? 'bg-green-50 border-green-200'
                                    : 'bg-red-50 border-red-200'
                                }`}
                        >
                            <View className="flex-row items-center mb-2">
                                <Ionicons
                                    name={success ? 'checkmark-circle' : 'alert-circle'}
                                    size={22}
                                    color={success ? '#059669' : '#dc2626'}
                                    style={{ marginLeft: 8 }}
                                />
                                <Text
                                    className={`text-base font-cairo-semibold ${success ? 'text-green-800' : 'text-red-800'
                                        }`}
                                >
                                    {success ? 'تم الإرسال بنجاح' : 'حدث خطأ'}
                                </Text>
                            </View>
                            <Text className={`text-sm font-cairo ${success ? 'text-green-700' : 'text-red-700'}`}>
                                {result}
                            </Text>
                        </Animated.View>
                    )}

                    {/* Submit Button */}
                    <Animated.View
                        style={{
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        }}
                    >
                        <TouchableOpacity
                            onPress={onStartNegotiation}
                            disabled={submitting}
                            className="rounded-2xl py-4 items-center justify-center flex-row shadow-lg"
                            style={{ backgroundColor: '#f97316' }}
                        >
                            {submitting ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <>
                                    <Text className="text-white text-lg font-cairo-bold mr-2">
                                        إرسال طلب المفاوضة
                                    </Text>
                                    <Ionicons name="paper-plane" size={22} color="white" />
                                </>
                            )}
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Help Section */}
                    <View className="mt-6 bg-gray-100 rounded-2xl p-4">
                        <View className="flex-row items-center mb-2">
                            <Ionicons name="help-circle-outline" size={20} color="#6b7280" style={{ marginLeft: 6 }} />
                            <Text className="text-sm font-cairo-semibold text-gray-700">نصائح للحصول على أفضل عرض</Text>
                        </View>
                        <Text className="text-xs font-cairo text-gray-600 leading-5 mb-2">
                            • املأ جميع الحقول الاختيارية للحصول على عروض أكثر دقة
                        </Text>
                        <Text className="text-xs font-cairo text-gray-600 leading-5 mb-2">
                            • انتظر 24 ساعة على الأقل لاستقبال جميع العروض
                        </Text>
                        <Text className="text-xs font-cairo text-gray-600 leading-5">
                            • قارن بين العروض بناءً على السعر والتقييمات
                        </Text>
                    </View>
                </ScrollView>
            </View>
        </>
    );
}
