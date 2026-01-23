import {
    fetchTransportRegions,
    getCheapestTransportPrice,
    getOfficialTransportPrice,
} from '@/services/transport-prices';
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

interface PriceResult {
    price?: number;
    message?: string;
    fromRegion?: string;
    toRegion?: string;
    distanceKm?: number;
}

export default function TransportPricesScreen() {
    const insets = useSafeAreaInsets();
    const [regions, setRegions] = useState<string[]>([]);
    const [loadingRegions, setLoadingRegions] = useState<boolean>(false);

    // Form fields
    const [fromRegion, setFromRegion] = useState<string>('');
    const [toRegion, setToRegion] = useState<string>('');
    const [distanceKm, setDistanceKm] = useState<string>('');

    // Results
    const [officialResult, setOfficialResult] = useState<PriceResult | null>(null);
    const [cheapestResult, setCheapestResult] = useState<PriceResult | null>(null);
    const [loadingOfficial, setLoadingOfficial] = useState(false);
    const [loadingCheapest, setLoadingCheapest] = useState(false);

    // Dropdowns
    const [openFrom, setOpenFrom] = useState(false);
    const [openTo, setOpenTo] = useState(false);

    // Animations
    const [fadeAnim] = useState(new Animated.Value(0));
    const [slideAnim] = useState(new Animated.Value(50));

    useEffect(() => {
        loadRegions();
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

    const loadRegions = async () => {
        try {
            setLoadingRegions(true);
            const res = await fetchTransportRegions();
            const list = (res as any)?.data || (res as any) || [];
            setRegions(Array.isArray(list) ? list : []);
        } catch (e: any) {
            Alert.alert('خطأ', e?.message || 'فشل تحميل المناطق');
        } finally {
            setLoadingRegions(false);
        }
    };

    const validateForm = (): boolean => {
        if (!fromRegion) {
            Alert.alert('حقل مطلوب', 'الرجاء اختيار منطقة الانطلاق');
            return false;
        }
        if (!toRegion) {
            Alert.alert('حقل مطلوب', 'الرجاء اختيار منطقة الوصول');
            return false;
        }

        return true;
    };

    const handleGetOfficialPrice = async () => {
        if (!validateForm()) return;

        try {
            setLoadingOfficial(true);
            const dto = {
                fromRegion,
                toRegion,
                distanceKm: distanceKm ? Number(distanceKm) : undefined,
            };
            const res = await getOfficialTransportPrice(dto);
            const data = (res as any)?.data ?? res;
            setOfficialResult(data);
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.message ||
                e?.message ||
                'فشل جلب السعر الرسمي';
            Alert.alert('خطأ', msg);
            setOfficialResult(null);
        } finally {
            setLoadingOfficial(false);
        }
    };

    const handleGetCheapestPrice = async () => {
        if (!validateForm()) return;

        try {
            setLoadingCheapest(true);
            const dto = {
                fromRegion,
                toRegion,
                distanceKm: distanceKm ? Number(distanceKm) : undefined,
            };
            const res = await getCheapestTransportPrice(dto);
            const data = (res as any)?.data ?? res;
            setCheapestResult(data);
        } catch (e: any) {
            const msg =
                e?.response?.data?.message ||
                e?.response?.message ||
                e?.message ||
                'فشل جلب أرخص سعر';
            Alert.alert('خطأ', msg);
            setCheapestResult(null);
        } finally {
            setLoadingCheapest(false);
        }
    };

    const handleGetBothPrices = async () => {
        if (!validateForm()) return;
        await Promise.all([handleGetOfficialPrice(), handleGetCheapestPrice()]);
    };

    const handleStartNegotiation = () => {
        router.push('/transport-prices/negotiation' as any);
    };

    const renderPriceCard = (
        title: string,
        subtitle: string,
        result: PriceResult | null,
        loading: boolean,
        onPress: () => void,
        buttonColor: string,
        icon: string,
        recommended?: boolean
    ) => (
        <Animated.View
            style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
            }}
            className="p-5 mb-4 bg-white rounded-2xl border border-gray-100 shadow-sm"
        >
            {/* Header */}
            <View className="flex-row justify-between items-center mb-4">
                <View className="flex-1">
                    <View className="flex-row items-center">
                        <Text className="text-xl text-gray-800 font-cairo-bold">{title}</Text>
                        {recommended && (
                            <View className="px-3 py-1 mr-2 bg-green-100 rounded-full">
                                <Text className="text-xs text-green-700 font-cairo-semibold">موصى به</Text>
                            </View>
                        )}
                    </View>
                    <Text className="mt-1 text-sm text-gray-500 font-cairo">{subtitle}</Text>
                </View>
                <View className={`justify-center items-center w-12 h-12 rounded-full`} style={{ backgroundColor: buttonColor + '20' }}>
                    <Ionicons name={icon as any} size={24} color={buttonColor} />
                </View>
            </View>

            {/* Result Display */}
            {result && (
                <View className="p-4 mb-4 bg-gray-50 rounded-xl border border-gray-100">
                    <View className="flex-row justify-between items-center mb-2">
                        <Text className="text-sm text-gray-600 font-cairo">السعر المقدر</Text>
                        <Ionicons name="checkmark-circle" size={20} color="#1b6b2f" />
                    </View>
                    <View className="flex-row items-baseline">
                        <Text className="text-3xl text-gray-900 font-cairo-bold">
                            {result.price || 'غير متوفر'}
                        </Text>
                        {result.price && (
                            <Text className="mr-2 text-base text-gray-500 font-cairo">ل.س</Text>
                        )}
                    </View>
                    {result.message && (
                        <Text className="mt-2 text-sm text-gray-600 font-cairo">{result.message}</Text>
                    )}
                </View>
            )}

            {/* Button */}
            <TouchableOpacity
                onPress={onPress}
                disabled={loading}
                className="flex-row justify-center items-center py-4 rounded-xl"
                style={{ backgroundColor: buttonColor }}
            >
                {loading ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <>
                        <Text className="mr-2 text-base text-white font-cairo-semibold">احسب السعر</Text>
                        <Ionicons name="calculator-outline" size={20} color="white" />
                    </>
                )}
            </TouchableOpacity>
        </Animated.View>
    );

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View className="flex-1 bg-gray-50">
                {/* Header */}
                <View
                    className="px-4 pb-4 bg-white border-b border-gray-200 shadow-sm"
                    style={{ paddingTop: insets.top + 16 }}
                >
                    <View className="flex-row justify-between items-center mb-4">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="justify-center items-center w-10 h-10 bg-gray-100 rounded-xl"
                        >
                            <Ionicons name="chevron-forward" size={24} color="#1b6b2f" />
                        </TouchableOpacity>
                        <View className="flex-1 items-end mr-3">
                            <Text className="text-2xl text-gray-800 font-cairo-bold">أسعار النقل</Text>
                            <Text className="text-sm font-cairo text-gray-500 mt-0.5">
                                احسب تكلفة النقل بين المحافظات
                            </Text>
                        </View>
                    </View>

                    {/* Info Banner */}
                    <View className="flex-row items-start p-3 bg-blue-50 rounded-xl border border-blue-100">
                        <Ionicons name="information-circle" size={20} color="#3b82f6" style={{ marginLeft: 8 }} />
                        <Text className="flex-1 text-xs leading-5 text-blue-700 font-cairo">
                            قارن بين الأسعار الرسمية والأسعار المخفضة لتوفير تكاليف النقل
                        </Text>
                    </View>
                </View>

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 }}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Form Section */}
                    <Animated.View
                        style={{
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        }}
                        className="p-5 mb-4 bg-white rounded-2xl border border-gray-100 shadow-sm"
                    >
                        <View className="flex-row items-center mb-4">
                            <View className="justify-center items-center ml-3 w-10 h-10 bg-green-100 rounded-xl">
                                <Ionicons name="location" size={20} color="#1b6b2f" />
                            </View>
                            <Text className="text-lg text-gray-800 font-cairo-bold">معلومات الرحلة</Text>
                        </View>

                        {/* From Region */}
                        <View className="mb-4">
                            <Text className="mb-2 text-sm text-gray-700 font-cairo-semibold">من محافظة</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    setOpenFrom(!openFrom);
                                    setOpenTo(false);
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
                                <View className="overflow-hidden mt-2 bg-white rounded-xl border border-gray-200" style={{ maxHeight: 240 }}>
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
                            <Text className="mb-2 text-sm text-gray-700 font-cairo-semibold">إلى محافظة</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    setOpenTo(!openTo);
                                    setOpenFrom(false);
                                }}
                                className="border border-gray-300 rounded-xl px-4 py-3.5 bg-white flex-row items-center justify-between"
                            >
                                <Text
                                    className={`text-base font-cairo ${toRegion ? 'text-gray-800' : 'text-gray-400'
                                        }`}
                                >
                                    {toRegion || (loadingRegions ? 'جاري التحميل...' : 'اختر المنطقة')}
                                </Text>
                                <Ionicons
                                    name={openTo ? 'chevron-up' : 'chevron-down'}
                                    size={20}
                                    color="#6b7280"
                                />
                            </TouchableOpacity>
                            {openTo && regions.length > 0 && (
                                <View className="overflow-hidden mt-2 bg-white rounded-xl border border-gray-200" style={{ maxHeight: 240 }}>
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

                        {/* Distance */}
                        <View className="mb-4">
                            <View className="flex-row justify-between items-center mb-2">
                                <Text className="text-sm text-gray-700 font-cairo-semibold">المسافة (كم)</Text>
                                <Text className="text-xs text-gray-500 font-cairo">اختياري</Text>
                            </View>
                            <View className="flex-row items-center px-4 bg-white rounded-xl border border-gray-300">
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

                        {/* Calculate All Button */}
                        <TouchableOpacity
                            onPress={handleGetBothPrices}
                            disabled={loadingOfficial || loadingCheapest}
                            className="flex-row justify-center items-center py-4 bg-gradient-to-r from-green-600 to-green-700 rounded-xl shadow-md"
                            style={{ backgroundColor: '#1b6b2f' }}
                        >
                            {loadingOfficial || loadingCheapest ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <>
                                    <Text className="mr-2 text-base text-white font-cairo-bold">
                                        احسب جميع الأسعار
                                    </Text>
                                    <Ionicons name="calculator" size={22} color="white" />
                                </>
                            )}
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Price Cards */}
                    <View className="mb-4">
                        <Text className="mr-1 mb-3 text-lg text-gray-800 font-cairo-bold">نتائج الأسعار</Text>

                        {renderPriceCard(
                            'السعر الرسمي',
                            'السعر الحكومي المعتمد للنقل',
                            officialResult,
                            loadingOfficial,
                            handleGetOfficialPrice,
                            '#3b82f6',
                            'document-text'
                        )}

                        {renderPriceCard(
                            'أرخص سعر',
                            'أفضل عرض متاح من شركات النقل',
                            cheapestResult,
                            loadingCheapest,
                            handleGetCheapestPrice,
                            '#059669',
                            'pricetag',
                            true
                        )}
                    </View>

                    {/* Negotiation CTA */}
                    <Animated.View
                        style={{
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                            backgroundColor: '#f97316'
                        }}
                        className="p-6 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg"

                    >
                        <View className="flex-row items-center mb-3">
                            <View className="justify-center items-center ml-3 w-12 h-12 rounded-full bg-white/20">
                                <Ionicons name="chatbubbles" size={24} color="white" />
                            </View>
                            <View className="flex-1">
                                <Text className="text-xl text-white font-cairo-bold">ابدأ المفاوضة</Text>
                                <Text className="text-sm font-cairo text-white/90 mt-0.5">
                                    احصل على أفضل سعر بالتفاوض المباشر
                                </Text>
                            </View>
                        </View>

                        <View className="p-3 mb-4 rounded-xl bg-white/10">
                            <View className="flex-row items-start mb-2">
                                <Ionicons name="checkmark-circle" size={18} color="white" style={{ marginLeft: 6 }} />
                                <Text className="flex-1 text-sm text-white font-cairo">
                                    تواصل مع أكثر من شركة نقل
                                </Text>
                            </View>
                            <View className="flex-row items-start mb-2">
                                <Ionicons name="checkmark-circle" size={18} color="white" style={{ marginLeft: 6 }} />
                                <Text className="flex-1 text-sm text-white font-cairo">
                                    استقبل عروض أسعار متعددة
                                </Text>
                            </View>
                            <View className="flex-row items-start">
                                <Ionicons name="checkmark-circle" size={18} color="white" style={{ marginLeft: 6 }} />
                                <Text className="flex-1 text-sm text-white font-cairo">وفّر حتى 30% من التكلفة</Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            onPress={handleStartNegotiation}
                            className="flex-row justify-center items-center py-4 bg-white rounded-xl shadow-md"
                        >
                            <Text className="mr-2 text-base text-orange-600 font-cairo-bold">
                                ابدأ المفاوضة الآن
                            </Text>
                            <Ionicons name="arrow-back" size={20} color="#f97316" />
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Help Section */}
                    <View className="p-4 mt-6 bg-gray-100 rounded-2xl">
                        <View className="flex-row items-center mb-2">
                            <Ionicons name="help-circle-outline" size={20} color="#6b7280" style={{ marginLeft: 6 }} />
                            <Text className="text-sm text-gray-700 font-cairo-semibold">كيف يعمل النظام؟</Text>
                        </View>
                        <Text className="text-xs leading-5 text-gray-600 font-cairo">
                            نوفر لك ثلاث طرق لحساب تكلفة النقل: السعر الرسمي المعتمد من الحكومة، أرخص سعر متاح
                            من شركات النقل المسجلة، أو المفاوضة المباشرة للحصول على أفضل عرض.
                        </Text>
                    </View>
                </ScrollView>
            </View>
        </>
    );
}
