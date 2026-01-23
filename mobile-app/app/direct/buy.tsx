import { createDirectOrder, getDirectListing } from '@/services/direct';
import { pushLocalNotification } from '@/services/localNotificationService';
import { getAuthUser } from '@/storage/auth-storage';
import type { DirectListing } from '@/types/direct';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type PaymentMethodOption = {
    id: string;
    label: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
};

const PAYMENT_METHODS: PaymentMethodOption[] = [
    {
        id: 'card',
        label: 'بطاقة بنكية',
        description: 'Visa / MasterCard',
        icon: 'card-outline',
    },
    {
        id: 'wallet',
        label: 'محفظة إلكترونية',
        description: 'محفظة أونلاين موثوقة',
        icon: 'wallet-outline',
    },

];

const simulatePayment = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));
const ADDRESS_REQUIRED_MESSAGE = 'يرجى إدخال عنوان التوصيل.';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PaymentMethodCardProps {
    method: PaymentMethodOption;
    selected: boolean;
    onSelect: () => void;
    disabled?: boolean;
}

const PaymentMethodCard: React.FC<PaymentMethodCardProps> = ({ method, selected, onSelect, disabled }) => {
    const scale = useRef(new Animated.Value(selected ? 1.04 : 1)).current;

    useEffect(() => {
        const anim = Animated.spring(scale, {
            toValue: selected ? 1.04 : 1,
            // Use JS driver to avoid rare native driver crashes on some Android devices when unmounting mid-animation
            useNativeDriver: false,
            friction: 6,
            tension: 120,
        });
        anim.start();
        return () => {
            try { (scale as any).stopAnimation && (scale as any).stopAnimation(); } catch { }
        };
    }, [selected, scale]);

    return (
        <Pressable onPress={onSelect} disabled={disabled} className="active:opacity-80">
            <Animated.View
                className={`px-4 py-4 rounded-2xl border ${selected ? 'bg-emerald-50 border-emerald-400 shadow-lg shadow-emerald-100' : 'bg-white border-gray-200 shadow-sm'}`}
                style={{ transform: [{ scale }] }}
            >
                <View className="flex-row gap-4 justify-between items-center">
                    <View className={`w-12 h-12 items-center justify-center rounded-2xl ${selected ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                        <Ionicons name={method.icon} size={22} color={selected ? '#047857' : '#6B7280'} />
                    </View>
                    <View className="flex-1 items-start">
                        <Text className={`text-base text-right font-cairo-bold ${selected ? 'text-emerald-700' : 'text-gray-800'}`}>{method.label}</Text>
                        <Text className="mt-1 text-sm text-right text-gray-500 font-cairo">{method.description}</Text>
                    </View>
                    <View className={`w-6 h-6 rounded-full border items-center justify-center ${selected ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-gray-300'}`}>
                        {selected && <Ionicons name="checkmark" size={14} color="white" />}
                    </View>
                </View>
            </Animated.View>
        </Pressable>
    );
};

export default function DirectBuyScreen() {
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams();
    const listingId = Number(params?.id);
    const [listing, setListing] = useState<DirectListing | null>(null);
    const [buyerUserId, setBuyerUserId] = useState<number | null>(null);
    // const [qty, setQty] = useState<string>('');
    const [deliveryAddress, setDeliveryAddress] = useState<string>('');
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
    const [listingLoading, setListingLoading] = useState<boolean>(true);
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [addressError, setAddressError] = useState<string | null>(null);
    const deliveryAddressInputRef = useRef<TextInput | null>(null);
    const [activeSlide, setActiveSlide] = useState(0);

    useEffect(() => {
        let isMounted = true;
        const load = async () => {
            setListingLoading(true);
            setError(null);
            try {
                const u = await getAuthUser<any>();
                if (isMounted) {
                    setBuyerUserId(u?.userId || u?.id || null);
                }

                if (!listingId || Number.isNaN(listingId)) {
                    if (isMounted) {
                        setError('تعذر العثور على العرض المطلوب');
                        setListing(null);
                    }
                    return;
                }

                const res = await getDirectListing(listingId);
                const data = (res as any)?.data ?? res;
                if (isMounted) {
                    if (data) {
                        setListing(data);
                        // setQty(data?.minOrderQty ? String(data.minOrderQty) : '');
                    } else {
                        setListing(null);
                        setError('لم يتم العثور على هذا العرض');
                    }
                }
            } catch (e: any) {
                if (isMounted) {
                    setListing(null);
                    setError(e?.message || 'فشل في تحميل تفاصيل العرض');
                }
            } finally {
                if (isMounted) {
                    setListingLoading(false);
                }
            }
        };

        load();
        return () => {
            isMounted = false;
        };
    }, [listingId]);

    const selectedMethod = useMemo(
        () => PAYMENT_METHODS.find((method) => method.id === selectedPaymentMethod) || null,
        [selectedPaymentMethod]
    );

    const galleryImages = useMemo(() => {
        if (!listing) return [];
        const imgs = [];
        if (listing.productMainImage) imgs.push(listing.productMainImage);
        if (Array.isArray(listing.images)) {
            imgs.push(...listing.images);
        }
        return imgs;
    }, [listing]);

    const handleDeliveryAddressChange = (text: string) => {
        setDeliveryAddress(text);
        if (addressError) {
            setAddressError(null);
        }
        setError((prev) => (prev === ADDRESS_REQUIRED_MESSAGE ? null : prev));
    };

    const onBuy = async () => {
        if (submitting) return;
        if (!buyerUserId || !listingId || !listing) {
            setError('حدث خطأ في تحميل بيانات المستخدم أو العرض.');
            return;
        }

        // const numQty = Number(qty);
        // if (!numQty || numQty <= 0) {
        //     setError('يرجى إدخال كمية صحيحة.');
        //     return;
        // }

        // if (numQty < listing.minOrderQty) {
        //     setError(`الحد الأدنى للطلب هو ${listing.minOrderQty}.`);
        //     return;
        // }
        // if (listing.maxOrderQty && numQty > listing.maxOrderQty) {
        //     setError(`الحد الأقصى للطلب هو ${listing.maxOrderQty}.`);
        //     return;
        // }
        // if (numQty > listing.availableQty) {
        //     setError(`الكمية المتاحة هي ${listing.availableQty} فقط.`);
        //     return;
        // }

        if (!deliveryAddress.trim()) {
            setAddressError(ADDRESS_REQUIRED_MESSAGE);
            setError(ADDRESS_REQUIRED_MESSAGE);
            deliveryAddressInputRef.current?.focus();
            return;
        }

        if (!selectedMethod) {
            setError('يرجى اختيار طريقة الدفع.');
            return;
        }


        setError(null);
        setSubmitting(true);

        try {
            await simulatePayment();
            const orderResponse = await createDirectOrder({
                listingId,
                buyerUserId,
                qty: listing.availableQty,
                deliveryAddress: deliveryAddress.trim(),
                paymentMethod: selectedMethod.label,
            });

            const orderData = (orderResponse as any)?.data ?? orderResponse;
            const normalizeId = (value: any): number | undefined => {
                const parsed = Number(
                    value?.orderId ??
                    value?.id ??
                    value?.order?.orderId ??
                    value?.order?.id ??
                    value
                );
                return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
            };

            const createdOrderId = normalizeId(orderData);
            const chatIdCandidate =
                orderData?.chatId ??
                orderData?.conversationId ??
                orderData?.conversation?.conversationId ??
                orderData?.chat?.conversationId ??
                orderData?.chat?.chatId;
            const createdChatId = normalizeId(chatIdCandidate);

            const listingName = listing.title?.trim() || listing.cropName?.trim() || 'الطلب المباشر';

            try {
                await pushLocalNotification({
                    title: '✅ تم إرسال طلبك',
                    body: `تم تقديم طلبك للعرض ${listingName}.`,
                    action: createdChatId
                        ? {
                            type: 'navigate',
                            route: '/chat/[conversationId]',
                            params: { conversationId: String(createdChatId) },
                        }
                        : createdOrderId
                            ? {
                                type: 'navigate',
                                route: '/direct/orders/[id]',
                                params: { id: String(createdOrderId) },
                            }
                            : {
                                type: 'navigate',
                                route: '/direct/orders',
                            },
                    data: {
                        listingId: String(listingId),
                        ...(createdOrderId ? { orderId: String(createdOrderId) } : {}),
                        ...(createdChatId ? { chatId: String(createdChatId) } : {}),
                    },
                });
            } catch (notificationError) {
                console.warn('Failed to push local notification for direct order', notificationError);
            }

            const navigateToSuccessDestination = () => {
                if (createdChatId) {
                    router.replace({
                        pathname: '/chat/[conversationId]',
                        params: { conversationId: String(createdChatId) },
                    });
                    return;
                }

                if (createdOrderId) {
                    router.replace({
                        pathname: '/direct/orders/[id]',
                        params: { id: String(createdOrderId) },
                    });
                    return;
                }

                router.replace({ pathname: '/direct/orders' });
            };

            Alert.alert('تم إرسال الطلب', 'سنقوم بالتواصل معك لإتمام العملية.', [
                {
                    text: 'حسناً',
                    onPress: navigateToSuccessDestination,
                },
            ]);
        } catch (e: any) {
            const message = e?.message || e?.detail || e?.response?.error?.detail || 'فشل في تنفيذ الطلب.';
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <View className="flex-1 bg-gray-50">
                <View className="flex-1">
                    <View className="pb-6 bg-emerald-600 rounded-b-3xl shadow-md">
                        <View className="px-5 pb-6" style={{ paddingTop: insets.top + 20 }}>
                            <View className="flex-row justify-between items-center">

                                <View className="flex-1 items-start ml-3">
                                    <Text className="w-full text-2xl text-white font-cairo-bold">إكمال عملية الشراء</Text>
                                    <Text className="mt-1 w-full text-sm text-white ext-emerald-100 font-cairo">
                                        راجع تفاصيل العرض وأدخل معلومات الطلب
                                    </Text>
                                </View>
                                <Pressable
                                    onPress={() => router.back()}
                                    className="p-2 rounded-full bg-white/10"
                                    hitSlop={8}
                                >
                                    <Ionicons name="arrow-back" size={22} color="white" />
                                </Pressable>
                            </View>
                        </View>
                    </View>

                    <ScrollView
                        style={{ flex: 1, marginTop: -32 }}
                        contentContainerStyle={{ paddingTop: 42, paddingHorizontal: 20, paddingBottom: 48 }}
                        showsVerticalScrollIndicator={false}
                    >
                        {listingLoading ? (
                            <View className="justify-center items-center py-12">
                                <ActivityIndicator size="large" color="#059669" />
                                <Text className="mt-3 text-sm text-gray-500 font-cairo">جاري تحميل تفاصيل العرض...</Text>
                            </View>
                        ) : (
                            <>
                                {error && (
                                    <View className="px-4 py-3 mb-4 bg-red-50 rounded-2xl border border-red-200">
                                        <Text className="text-sm text-red-700 font-cairo">{error}</Text>
                                    </View>
                                )}

                                {listing ? (
                                    <>
                                        <View className="overflow-hidden mt-5 mb-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
                                            {galleryImages.length > 0 && (
                                                <View className="relative bg-gray-100 h-[240px]">
                                                    <FlatList
                                                        data={galleryImages}
                                                        horizontal
                                                        pagingEnabled
                                                        showsHorizontalScrollIndicator={false}
                                                        onMomentumScrollEnd={(event) => {
                                                            const slideIndex = Math.ceil(
                                                                event.nativeEvent.contentOffset.x /
                                                                event.nativeEvent.layoutMeasurement.width
                                                            );
                                                            setActiveSlide(slideIndex);
                                                        }}
                                                        renderItem={({ item }) => (
                                                            <View style={{ width: SCREEN_WIDTH - 40, height: 240 }}>
                                                                <ExpoImage
                                                                    source={{ uri: item }}
                                                                    style={{ width: '100%', height: '100%' }}
                                                                    contentFit="cover"
                                                                    transition={200}
                                                                />
                                                            </View>
                                                        )}
                                                        keyExtractor={(_, index) => index.toString()}
                                                    />
                                                    {galleryImages.length > 1 && (
                                                        <View className="absolute bottom-3 left-0 right-0 flex-row justify-center gap-1.5">
                                                            {galleryImages.map((_, i) => (
                                                                <View
                                                                    key={i}
                                                                    className={`h-1.5 rounded-full transition-all ${i === activeSlide ? 'w-6 bg-emerald-500' : 'w-1.5 bg-white/60'}`}
                                                                />
                                                            ))}
                                                        </View>
                                                    )}
                                                    <View className="absolute top-3 right-3 px-2 py-1 rounded-lg backdrop-blur-sm bg-black/50">
                                                        <Text className="text-xs text-white font-cairo-bold">
                                                            {activeSlide + 1} / {galleryImages.length}
                                                        </Text>
                                                    </View>
                                                </View>
                                            )}

                                            <View className="p-5">
                                                <View className="flex-row justify-between items-start">
                                                    <View className="flex-1 items-start">
                                                        <Text className="text-lg text-right text-gray-900 font-cairo-bold" numberOfLines={1}>
                                                            {listing.title || listing.cropName || 'عرض للبيع المباشر'}
                                                        </Text>
                                                        {listing.cropName ? (
                                                            <Text className="mt-1 text-sm text-right text-gray-500 font-cairo" numberOfLines={1}>
                                                                {listing.cropName}
                                                            </Text>
                                                        ) : null}
                                                    </View>
                                                    <View className="items-start">
                                                        <Text className="text-xs text-gray-500 font-cairo">السعر للوحدة</Text>
                                                        <Text className="text-right text-emerald-700 text-md font-cairo-bold">
                                                            {listing.unitPrice} / {listing.unit || '-'}
                                                        </Text>
                                                    </View>
                                                </View>

                                                <View className="gap-3 mt-5">
                                                    <View className="flex-row justify-between items-center">
                                                        <View className="flex-row gap-2 items-center">
                                                            <View className="justify-center items-center w-10 h-10 bg-emerald-50 rounded-2xl">
                                                                <Ionicons name="cube-outline" size={20} color="#047857" />
                                                            </View>
                                                            <Text className="text-sm text-gray-500 font-cairo">الكمية المتاحة</Text>
                                                        </View>
                                                        <Text className="text-lg text-gray-900 font-cairo-bold">{listing.availableQty}</Text>
                                                    </View>
                                                    {listing.minOrderQty ? (
                                                        <View className="flex-row justify-between items-center">
                                                            <View className="flex-row gap-2 items-center">
                                                                <View className="justify-center items-center w-10 h-10 bg-emerald-50 rounded-2xl">
                                                                    <Ionicons name="trending-up-outline" size={20} color="#047857" />
                                                                </View>
                                                                <Text className="text-sm text-gray-500 font-cairo">الحد الأدنى للطلب</Text>
                                                            </View>
                                                            <Text className="text-sm text-gray-900 font-cairo-semibold">{listing.minOrderQty}</Text>
                                                        </View>
                                                    ) : null}
                                                    {listing.maxOrderQty ? (
                                                        <View className="flex-row justify-between items-center">
                                                            <View className="flex-row gap-2 items-center">
                                                                <View className="justify-center items-center w-10 h-10 bg-emerald-50 rounded-2xl">
                                                                    <Ionicons name="speedometer-outline" size={20} color="#047857" />
                                                                </View>
                                                                <Text className="text-sm text-gray-500 font-cairo">الحد الأقصى للطلب</Text>
                                                            </View>
                                                            <Text className="text-sm text-gray-900 font-cairo-semibold">{listing.maxOrderQty}</Text>
                                                        </View>
                                                    ) : null}
                                                </View>
                                            </View>
                                        </View>

                                        {/* <View className="mb-6">
                                            <Text className="text-base text-right text-gray-800 font-cairo-semibold">الكمية المطلوبة</Text>
                                            <Text className="mt-1 text-sm text-right text-gray-500 font-cairo">
                                                يرجى إدخال كمية ضمن الحدود المتاحة
                                            </Text>
                                            <TextInput
                                                value={qty}
                                                onChangeText={setQty}
                                                keyboardType="numeric"
                                                placeholder="أدخل الكمية المطلوبة"
                                                placeholderTextColor="#9CA3AF"
                                                textAlign="right"
                                                className="px-4 py-3 mt-3 w-full text-base text-gray-900 bg-white rounded-2xl border border-gray-200 font-cairo"
                                            />
                                        </View> */}

                                        <View className="mb-6">
                                            <Text className="text-base text-gray-800 font-cairo-semibold">عنوان التوصيل</Text>
                                            <TextInput
                                                ref={deliveryAddressInputRef}
                                                value={deliveryAddress}
                                                onChangeText={handleDeliveryAddressChange}
                                                placeholder="أدخل عنوان التوصيل بالتفصيل"
                                                placeholderTextColor="#9CA3AF"
                                                textAlign="right"
                                                className={`px-4 py-3 mt-3 w-full text-base text-gray-900 rounded-2xl border font-cairo ${addressError ? 'bg-red-50 border-red-400' : 'bg-white border-gray-200'}`}
                                                multiline
                                            />
                                            {addressError ? (
                                                <Text className="mt-2 text-sm text-red-600 font-cairo-semibold">{addressError}</Text>
                                            ) : null}
                                        </View>

                                        <View className="mb-6">
                                            <Text className="text-base text-gray-800 font-cairo-semibold">طريقة الدفع</Text>
                                            <Text className="mt-1 text-sm text-gray-500 font-cairo">
                                                اختر الطريقة المناسبة لك لإتمام العملية
                                            </Text>

                                            <View className="gap-3 mt-4">
                                                {PAYMENT_METHODS.map((method) => (
                                                    <PaymentMethodCard
                                                        key={method.id}
                                                        method={method}
                                                        selected={selectedPaymentMethod === method.id}
                                                        onSelect={() => setSelectedPaymentMethod(method.id)}
                                                        disabled={submitting}
                                                    />
                                                ))}
                                            </View>
                                        </View>

                                        <Pressable
                                            onPress={onBuy}
                                            disabled={submitting}
                                            className={`flex-row items-center justify-center gap-2 px-4 py-3 rounded-2xl ${submitting ? 'bg-emerald-400' : 'bg-emerald-600'} active:bg-emerald-700`}
                                        >
                                            {submitting ? (
                                                <ActivityIndicator size="small" color="#FFFFFF" />
                                            ) : (
                                                <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                                            )}
                                            <Text className="text-base text-white font-cairo-semibold">
                                                {submitting ? 'جاري معالجة الطلب...' : 'تأكيد الطلب والدفع'}
                                            </Text>
                                        </Pressable>
                                    </>
                                ) : (
                                    <View className="justify-center items-center py-16">
                                        <Ionicons name="sad-outline" size={48} color="#9CA3AF" />
                                        <Text className="mt-4 text-base text-gray-500 font-cairo">
                                            لا تتوفر تفاصيل هذا العرض حالياً
                                        </Text>
                                    </View>
                                )}
                            </>
                        )}
                    </ScrollView>
                </View>

                {submitting && (
                    <View className="absolute inset-0 z-50 justify-center items-center bg-black/40">
                        <View className="gap-3 items-center px-6 py-5 bg-white rounded-3xl shadow-lg">
                            <ActivityIndicator size="large" color="#059669" />
                            <Text className="text-base text-gray-700 font-cairo-semibold">
                                جاري معالجة الدفع عبر {selectedMethod?.label || 'الطريقة المختارة'}
                            </Text>
                        </View>
                    </View>
                )}
            </View>
        </>
    );
}


