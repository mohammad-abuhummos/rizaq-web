import { BottomSheetSelect } from '@/components/ui/bottom-sheet-select';
import { getRandomTrendSvg } from '@/components/ui/market/TrendSvgs';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Path, Rect, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

interface ProductData {
    id: string;
    title: string;
    percentage: string;
    value: string;
    imageUrl: string;
    subtitle?: string;
    volume: string;
    marketDemand: 'high' | 'medium' | 'low';
}

type IoniconName = keyof typeof Ionicons.glyphMap;

interface Governorate {
    governorateId: number;
    nameAr: string;
    nameEn: string;
    isActive: boolean;
    createdAt: string;
    citiesCount: number;
}

interface GovernorateApiResponse {
    success: boolean;
    data: Governorate[];
}

interface VolumeAnalysisRecord {
    governorate: string;
    productName: string;
    productId: number;
    totalVolume: number;
    averagePrice: number;
    minPrice: number;
    maxPrice: number;
    transactionCount: number;
    marketValue: number;
    analysisDate: string;
}

interface PriceAnalysisRecord {
    governorate: string;
    productName: string;
    productId: number;
    totalVolume: number;
    averagePrice: number;
    minPrice: number;
    maxPrice: number;
    transactionCount: number;
    marketValue: number;
    analysisDate: string;
}

interface SupplyDemandRecord {
    productName: string;
    governorate: string;
    totalSupply: number;
    totalDemand: number;
    supplyDemandRatio: number;
    marketStatus: string;
}

interface ComprehensiveAnalysisData {
    volumeAnalysis: VolumeAnalysisRecord[];
    priceAnalysis: PriceAnalysisRecord[];
    supplyDemandAnalysis: SupplyDemandRecord[];
    generatedAt: string;
}

interface ComprehensiveAnalysisResponse {
    success: boolean;
    data: ComprehensiveAnalysisData;
}

const initialData: ProductData[] = [
    {
        id: '1',
        title: 'تفاح أخضر',
        subtitle: 'الفئة الممتازة',
        percentage: '+9.7%',
        value: '12,460',
        imageUrl:
            'https://images.pexels.com/photos/102104/pexels-photo-102104.jpeg?auto=compress&cs=tinysrgb&w=300',
        volume: '2.5 طن',
        marketDemand: 'high',
    },
    {
        id: '2',
        title: 'بندورة بلدي',
        subtitle: 'الفئة الأولى',
        percentage: '-2.3%',
        value: '1,939',
        imageUrl:
            'https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=300',
        volume: '5.1 طن',
        marketDemand: 'medium',
    },
    {
        id: '3',
        title: 'بقدونس',
        subtitle: 'الفئة الممتازة',
        percentage: '-2.3%',
        value: '2,723',
        imageUrl:
            'https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=300',
        volume: '800 كغ',
        marketDemand: 'medium',
    },
    {
        id: '4',
        title: 'خس',
        subtitle: 'الفئة الأولى',
        percentage: '-0.9%',
        value: '1,221',
        imageUrl:
            'https://images.pexels.com/photos/1352199/pexels-photo-1352199.jpeg?auto=compress&cs=tinysrgb&w=300',
        volume: '1.2 طن',
        marketDemand: 'low',
    },
    {
        id: '5',
        title: 'ليمون حامض',
        subtitle: 'بلدي',
        percentage: '+4.5%',
        value: '4,500',
        imageUrl:
            'https://images.pexels.com/photos/1414110/pexels-photo-1414110.jpeg?auto=compress&cs=tinysrgb&w=300',
        volume: '3.0 طن',
        marketDemand: 'high',
    },
    {
        id: '6',
        title: 'بطاطا',
        subtitle: 'قلع جديد',
        percentage: '+1.2%',
        value: '3,200',
        imageUrl:
            'https://images.pexels.com/photos/144248/potatoes-vegetables-erdfrucht-bio-144248.jpeg?auto=compress&cs=tinysrgb&w=300',
        volume: '10 طن',
        marketDemand: 'high',
    },
];

const GOVERNORATES_ENDPOINT = 'https://alhal.awnak.net/api/governorates';
const COMPREHENSIVE_ANALYSIS_ENDPOINT = 'https://alhal.awnak.net/api/MarketAnalysis/comprehensive-analysis';

const FALLBACK_GOVERNORATES = [
    { label: 'جميع المحافظات', value: '' },
    { label: 'دمشق', value: '5' },
    { label: 'ريف دمشق', value: '13' },
    { label: 'حلب', value: '2' },
    { label: 'حمص', value: '9' },
    { label: 'حماة', value: '8' },
    { label: 'اللاذقية', value: '11' },
    { label: 'طرطوس', value: '14' },
    { label: 'إدلب', value: '10' },
    { label: 'درعا', value: '6' },
    { label: 'السويداء', value: '4' },
    { label: 'القنيطرة', value: '12' },
    { label: 'دير الزور', value: '7' },
    { label: 'الحسكة', value: '1' },
    { label: 'الرقة', value: '3' },
];

const normalizeArabicName = (value?: string) => value?.replace(/\s+/g, ' ').trim() ?? '';
const safeGovernorateLabel = (value?: string) => (value?.trim().length ? value.trim() : 'جميع المحافظات');

const formatNumber = (value?: number, options?: Intl.NumberFormatOptions) => {
    if (value === undefined || value === null || Number.isNaN(value)) {
        return '—';
    }
    return Number(value).toLocaleString('en-US', {
        maximumFractionDigits: 1,
        minimumFractionDigits: 0,
        ...options,
    });
};

const formatCurrency = (value?: number, options?: Intl.NumberFormatOptions) => {
    if (value === undefined || value === null || Number.isNaN(value)) {
        return '—';
    }
    return `${Number(value).toLocaleString('en-US', {
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
        ...options,
    })} ل.س`;
};

const formatRatio = (value?: number) => {
    if (value === undefined || value === null || Number.isNaN(value)) {
        return '—';
    }
    return `${value.toFixed(2)}×`;
};

const formatShortDateLabel = (value?: string) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('ar-SY', {
        month: 'short',
        day: 'numeric',
    }) + ' · ' + date.toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' });
};

const formatFullTimestamp = (value?: string) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('ar-SY', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const getProductInitials = (value?: string) => {
    if (!value) return '—';
    const trimmed = value.trim();
    if (!trimmed) return '—';

    const segments = trimmed.split(/\s+/);
    if (segments.length >= 2) {
        return `${segments[0]?.[0] ?? ''}${segments[1]?.[0] ?? ''}`.trim() || trimmed.slice(0, 2);
    }
    return trimmed.slice(0, 2);
};

const formatDateForApi = (date: Date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
};

const formatDateFilterLabel = (date?: Date | null) => {
    if (!date) {
        return 'اختيار التاريخ';
    }
    return date.toLocaleDateString('ar-SY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const getDateRangeSummary = (start?: Date | null, end?: Date | null) => {
    if (!start && !end) {
        return 'كل الفترات';
    }

    if (start && end) {
        return `${formatDateFilterLabel(start)} → ${formatDateFilterLabel(end)}`;
    }

    if (start) {
        return `من ${formatDateFilterLabel(start)}`;
    }

    return `حتى ${formatDateFilterLabel(end)}`;
};

const getMarketStatusStyles = (status?: string) => {
    switch (status?.toLowerCase()) {
        case 'surplus':
            return { badge: 'bg-emerald-50 border-emerald-100', text: 'text-emerald-700' };
        case 'shortage':
            return { badge: 'bg-rose-50 border-rose-100', text: 'text-rose-700' };
        case 'balanced':
            return { badge: 'bg-amber-50 border-amber-100', text: 'text-amber-700' };
        default:
            return { badge: 'bg-gray-100 border-gray-200', text: 'text-gray-600' };
    }
};

export default function MarketAnalysisScreen() {
    const insets = useSafeAreaInsets();
    const [products, setProducts] = useState<ProductData[]>(initialData);
    const [trendComponents, setTrendComponents] = useState<{ [key: string]: React.ComponentType }>({});
    const [selectedPeriod, setSelectedPeriod] = useState<'day' | 'week' | 'month'>('day');
    const [cityOptions, setCityOptions] = useState(FALLBACK_GOVERNORATES);
    const [selectedCity, setSelectedCity] = useState<string>('');
    const [isCitySheetOpen, setIsCitySheetOpen] = useState(false);
    const [analysisData, setAnalysisData] = useState<ComprehensiveAnalysisData | null>(null);
    const [analysisLoading, setAnalysisLoading] = useState(true);
    const [analysisError, setAnalysisError] = useState<string | null>(null);
    const [analysisRefreshKey, setAnalysisRefreshKey] = useState(0);
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [activeDatePicker, setActiveDatePicker] = useState<'start' | 'end' | null>(null);
    const [areFiltersExpanded, setAreFiltersExpanded] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const fetchGovernorates = async () => {
            try {
                const response = await fetch(GOVERNORATES_ENDPOINT, {
                    headers: {
                        accept: '*/*',
                    },
                });

                if (!response.ok) {
                    throw new Error(`Governorates request failed with status ${response.status}`);
                }

                const payload: GovernorateApiResponse = await response.json();

                if (!payload?.success || !Array.isArray(payload?.data)) {
                    throw new Error('Governorates payload malformed');
                }

                const normalized = payload.data
                    .filter((item) => item.isActive)
                    .map((item) => ({
                        label: normalizeArabicName(item.nameAr) || item.nameEn || `محافظة ${item.governorateId}`,
                        value: String(item.governorateId),
                    }));

                if (isMounted && normalized.length) {
                    setCityOptions([{ label: 'جميع المحافظات', value: '' }, ...normalized]);
                }
            } catch (error) {
                console.error('Failed to fetch governorates', error);
            }
        };

        fetchGovernorates();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;
        const controller = new AbortController();

        const fetchAnalysis = async () => {
            setAnalysisLoading(true);
            setAnalysisError(null);

            try {
                const params = new URLSearchParams();
                if (selectedCity) {
                    params.append('Governorate', selectedCity);
                }
                if (startDate) {
                    params.append('StartDate', formatDateForApi(startDate));
                }
                if (endDate) {
                    params.append('EndDate', formatDateForApi(endDate));
                }

                const url = params.size
                    ? `${COMPREHENSIVE_ANALYSIS_ENDPOINT}?${params.toString()}`
                    : COMPREHENSIVE_ANALYSIS_ENDPOINT;

                const response = await fetch(url, {
                    headers: {
                        accept: '*/*',
                    },
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(`Comprehensive analysis request failed with status ${response.status}`);
                }

                const payload: ComprehensiveAnalysisResponse = await response.json();

                if (!payload?.success || !payload?.data) {
                    throw new Error('Comprehensive analysis payload malformed');
                }

                if (!isMounted) {
                    return;
                }

                setAnalysisData(payload.data);
            } catch (error) {
                if (controller.signal.aborted) {
                    return;
                }
                console.error('Failed to fetch comprehensive analysis', error);
                if (isMounted) {
                    setAnalysisError('تعذر تحميل التقارير الذكية، يرجى التحقق من الاتصال وإعادة المحاولة.');
                }
            } finally {
                if (!controller.signal.aborted && isMounted) {
                    setAnalysisLoading(false);
                }
            }
        };

        fetchAnalysis();

        return () => {
            isMounted = false;
            controller.abort();
        };
    }, [selectedCity, startDate, endDate, analysisRefreshKey]);

    // Update trend SVGs when percentage changes
    useEffect(() => {
        const newTrendComponents: { [key: string]: React.ComponentType } = {};
        products.forEach((product) => {
            const isPositive = product.percentage.startsWith('+');
            newTrendComponents[product.id] = getRandomTrendSvg(isPositive);
        });
        setTrendComponents(newTrendComponents);
    }, [products]);

    // Simulate fetching new data when city changes
    useEffect(() => {
        setProducts((currentProducts) => {
            // Shuffle the array
            const shuffled = [...currentProducts].sort(() => Math.random() - 0.5);

            // Modify values to look like different market data
            return shuffled.map(product => {
                const currentVal = parseInt(product.value.replace(/,/g, ''));
                // Randomize price by +/- 15%
                const variance = 1 + (Math.random() * 0.3 - 0.15);
                const newVal = Math.floor(currentVal * variance);

                // Randomize percentage
                const newPercent = ((Math.random() * 20) - 10).toFixed(1);
                const sign = Number(newPercent) >= 0 ? '+' : '';

                // Randomize volume slightly
                const volNum = parseFloat(product.volume);
                const isTon = product.volume.includes('طن');
                const newVol = (volNum * (0.8 + Math.random() * 0.4)).toFixed(1);

                return {
                    ...product,
                    value: newVal.toLocaleString('en-US'),
                    percentage: `${sign}${newPercent}%`,
                    volume: `${newVol} ${isTon ? 'طن' : 'كغ'}`
                };
            });
        });
    }, [selectedCity]);

    // Randomly update values simulation
    useEffect(() => {
        const interval = setInterval(() => {
            setProducts((prevProducts) =>
                prevProducts.map((product) => {
                    if (Math.random() > 0.7) {
                        const currentValue = parseInt(product.value.replace(/,/g, ''));
                        const changePercent = (Math.random() - 0.5) * 15;
                        const newValue = Math.floor(currentValue * (1 + changePercent / 100));
                        const formattedValue = newValue.toLocaleString('en-US');

                        const percentChange = ((newValue - currentValue) / currentValue * 100).toFixed(1);
                        const sign = percentChange >= '0' ? '+' : '';

                        return {
                            ...product,
                            value: formattedValue,
                            percentage: `${sign}${percentChange}%`,
                        };
                    }
                    return product;
                })
            );
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    const handleAnalysisRetry = () => setAnalysisRefreshKey((key) => key + 1);

    const handleDateSelection = (type: 'start' | 'end', selected: Date) => {
        if (type === 'start') {
            setStartDate(selected);
            setEndDate((prev) => (prev && prev < selected ? selected : prev));
        } else {
            setEndDate(selected);
            setStartDate((prev) => (prev && prev > selected ? selected : prev));
        }

        if (Platform.OS !== 'android') {
            setActiveDatePicker(null);
        }
    };

    const openDatePicker = (type: 'start' | 'end') => {
        const referenceDate =
            type === 'start'
                ? startDate ?? endDate ?? new Date()
                : endDate ?? startDate ?? new Date();

        if (Platform.OS === 'android') {
            DateTimePickerAndroid.open({
                value: referenceDate ?? new Date(),
                mode: 'date',
                is24Hour: true,
                onChange: (event, date) => {
                    if (event.type === 'set' && date) {
                        handleDateSelection(type, date);
                    }
                },
            });
        } else {
            setActiveDatePicker(type);
        }
    };

    const handleClearDateFilters = () => {
        setStartDate(null);
        setEndDate(null);
        setActiveDatePicker(null);
    };

    const renderProductCard = (product: ProductData) => {
        const isPositive = product.percentage.startsWith('+');
        const TrendComponent = trendComponents[product.id];

        return (
            <View key={product.id} className="flex-row items-center bg-[#2d2d2d] rounded-xl p-4 mb-3 shadow-sm">
                <View className="flex-row flex-1 items-center">
                    <Image
                        source={{ uri: product.imageUrl }}
                        style={{ width: 60, height: 60, borderRadius: 8 }}
                        contentFit="cover"
                    />
                    <View className="flex-1 items-start ml-3">
                        <Text className="text-base text-right text-white font-cairo-semibold">{product.title}</Text>
                        <Text className="text-xs text-right text-gray-400 mt-0.5 font-cairo">{product.subtitle}</Text>
                        <Text className="text-[10px] text-right text-gray-500 mt-1 font-cairo">حجم: {product.volume}</Text>
                    </View>
                </View>

                <View className="justify-center items-center px-4">
                    <View className="h-[30px] w-[80px]">
                        {TrendComponent && <TrendComponent />}
                    </View>
                </View>

                <View className="items-start min-w-[80px]">
                    <View className="flex-row items-center">
                        <Text className="mr-1 text-xs text-gray-400 font-cairo">ل.س</Text>
                        <Text className="text-lg text-white font-cairo-bold">{product.value}</Text>
                    </View>
                    <Text className={`text-sm font-cairo-semibold mt-0.5 ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                        {product.percentage}
                    </Text>
                </View>
            </View>
        );
    };

    const PeriodFilter = ({ label, value }: { label: string, value: 'day' | 'week' | 'month' }) => (
        <TouchableOpacity
            onPress={() => setSelectedPeriod(value)}
            className={`px-4 py-1.5 rounded-full ${selectedPeriod === value ? 'bg-black' : 'bg-gray-200'}`}
        >
            <Text className={`text-xs font-cairo-semibold ${selectedPeriod === value ? 'text-white' : 'text-gray-700'}`}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    const currentCityLabel = cityOptions.find(c => c.value === selectedCity)?.label || 'جميع المحافظات';
    const hasDateFilters = Boolean(startDate || endDate);
    const iosPickerValue =
        activeDatePicker === 'start'
            ? startDate ?? endDate ?? new Date()
            : endDate ?? startDate ?? new Date();

    return (
        <View className="flex-1 bg-gray-50">
            <Stack.Screen options={{ headerShown: false }} />

            {/* Custom Header */}
            <View className="z-10 px-5 pb-4 bg-white border-b border-gray-100 shadow-sm" style={{ paddingTop: insets.top + 10 }}>
                <View className="flex-row justify-between items-center mb-4">
                    <View className="flex-row gap-3 items-center">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="justify-center items-center w-10 h-10 bg-gray-50 rounded-full border border-gray-100"
                        >
                            <Ionicons name="arrow-back" size={20} color="#374151" />
                        </TouchableOpacity>
                        <Text className="text-xl text-gray-900 font-cairo-bold">تحليلات السوق</Text>
                    </View>
                    <TouchableOpacity className="justify-center items-center w-10 h-10 bg-gray-50 rounded-full border border-gray-100">
                        <Ionicons name="notifications-outline" size={20} color="#374151" />
                    </TouchableOpacity>
                </View>

                <View className="mt-3 bg-white rounded-2xl border border-gray-100 shadow-xs">
                    <TouchableOpacity
                        onPress={() => setAreFiltersExpanded((prev) => !prev)}
                        className="flex-row justify-between items-center px-4 py-4"
                    >
                        <View className="flex-1 mr-3">
                            <Text className="text-sm text-gray-900 font-cairo-bold">خيارات التصفية الذكية</Text>
                            <Text className="mt-1 text-xs text-gray-500 font-cairo">
                                {currentCityLabel} · {getDateRangeSummary(startDate, endDate)}
                            </Text>
                        </View>
                        <Ionicons
                            name={areFiltersExpanded ? 'chevron-up' : 'chevron-down'}
                            size={20}
                            color="#111827"
                        />
                    </TouchableOpacity>

                    {areFiltersExpanded && (
                        <>
                            <View className="mx-4 h-px bg-gray-100" />
                            <View className="px-4 py-4 border-b border-gray-100">
                                <TouchableOpacity
                                    onPress={() => setIsCitySheetOpen(true)}
                                    className="flex-row justify-between items-center px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 active:bg-gray-100"
                                >
                                    <View className="flex-row gap-2 items-center">
                                        <View className="justify-center items-center w-8 h-8 bg-emerald-100 rounded-full">
                                            <Ionicons name="location" size={16} color="#059669" />
                                        </View>
                                        <View className="items-start">
                                            <Text className="text-xs text-gray-500 font-cairo">عرض الأسعار في:</Text>
                                            <Text className="text-sm text-gray-900 font-cairo-bold">{currentCityLabel}</Text>
                                        </View>
                                    </View>
                                    <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                                </TouchableOpacity>
                            </View>

                            <View className="px-4 py-4">
                                <DateFiltersCard
                                    startDate={startDate}
                                    endDate={endDate}
                                    onStartPress={() => openDatePicker('start')}
                                    onEndPress={() => openDatePicker('end')}
                                    onClear={handleClearDateFilters}
                                    hasActiveFilters={hasDateFilters}
                                />

                                {Platform.OS !== 'android' && activeDatePicker && (
                                    <View className="p-4 mt-3 bg-gray-50 rounded-2xl border border-gray-100">
                                        <View className="flex-row justify-between items-center mb-2">
                                            <Text className="text-sm text-gray-800 font-cairo-bold">
                                                اختر {activeDatePicker === 'start' ? 'تاريخ البداية' : 'تاريخ النهاية'}
                                            </Text>
                                            <TouchableOpacity onPress={() => setActiveDatePicker(null)}>
                                                <Text className="text-xs text-emerald-600 font-cairo-semibold">إغلاق</Text>
                                            </TouchableOpacity>
                                        </View>
                                        <DateTimePicker
                                            value={iosPickerValue}
                                            mode="date"
                                            display="spinner"
                                            locale="ar-SY"
                                            onChange={(_, date) => {
                                                if (date) {
                                                    handleDateSelection(activeDatePicker, date);
                                                }
                                            }}
                                        />
                                    </View>
                                )}
                            </View>
                        </>
                    )}
                </View>
            </View>

            {/* Content Section */}
            <View className="flex-1 px-5 py-4">
                <View className="flex-row justify-between items-center mb-4">
                    <Text className="text-lg text-gray-800 font-cairo-bold">أسعار المحاصيل</Text>
                    <View className="flex-row gap-2">
                        <PeriodFilter label="يومي" value="day" />
                        <PeriodFilter label="أسبوعي" value="week" />
                    </View>
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                >
                    <View>
                        {products.map(renderProductCard)}
                    </View>

                    <ReportsSuite
                        loading={analysisLoading}
                        error={analysisError}
                        data={analysisData}
                        onRetry={handleAnalysisRetry}
                    />
                </ScrollView>
            </View>

            {/* City Selection Sheet */}
            <BottomSheetSelect
                isVisible={isCitySheetOpen}
                onClose={() => setIsCitySheetOpen(false)}
                title="اختر المحافظة"
                options={cityOptions}
                selectedOption={selectedCity}
                onSelect={(value: string) => {
                    setSelectedCity(value);
                    setIsCitySheetOpen(false);
                }}
            />
        </View>
    );
}

interface ReportsSuiteProps {
    loading: boolean;
    error: string | null;
    data: ComprehensiveAnalysisData | null;
    onRetry: () => void;
}

const ReportsSuite = ({ loading, error, data, onRetry }: ReportsSuiteProps) => {
    const hasData =
        !!data &&
        !!(
            data.volumeAnalysis?.length ||
            data.priceAnalysis?.length ||
            data.supplyDemandAnalysis?.length
        );

    return (
        <View className="mt-6">
            <View className="flex-row justify-between items-center mb-3">
                <Text className="text-lg text-gray-800 font-cairo-bold">التقارير الذكية</Text>
                {!loading && (
                    <TouchableOpacity
                        onPress={onRetry}
                        className="px-3 py-1.5 rounded-full bg-gray-100 border border-gray-200"
                    >
                        <Text className="text-xs text-gray-600 font-cairo-semibold">تحديث</Text>
                    </TouchableOpacity>
                )}
            </View>

            {loading && (
                <View className="items-center py-10 bg-white rounded-2xl border border-gray-100">
                    <ActivityIndicator color="#059669" />
                    <Text className="mt-3 text-sm text-gray-500 font-cairo">
                        جارٍ تحميل التقارير المتقدمة...
                    </Text>
                </View>
            )}

            {!loading && error && (
                <View className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                    <Text className="mb-1 text-sm text-rose-700 font-cairo-semibold">تعذر تحميل التقارير</Text>
                    <Text className="text-xs text-rose-600 font-cairo">
                        {error}
                    </Text>
                    <TouchableOpacity
                        onPress={onRetry}
                        className="self-start px-4 py-2 mt-3 bg-rose-600 rounded-full"
                    >
                        <Text className="text-xs text-white font-cairo-bold">إعادة المحاولة</Text>
                    </TouchableOpacity>
                </View>
            )}

            {!loading && !error && data && hasData && (
                <>
                    {!!data.volumeAnalysis?.length && (
                        <VolumeAnalysisSection data={data.volumeAnalysis} />
                    )}
                    {!!data.priceAnalysis?.length && (
                        <PriceAnalysisSection data={data.priceAnalysis} />
                    )}
                    {!!data.supplyDemandAnalysis?.length && (
                        <SupplyDemandSection data={data.supplyDemandAnalysis} />
                    )}
                    <Text className="text-[11px] text-gray-400 font-cairo mt-1">
                        آخر تحديث: {formatFullTimestamp(data.generatedAt)}
                    </Text>
                </>
            )}

            {!loading && !error && !hasData && (
                <View className="items-center p-5 bg-white rounded-2xl border border-gray-100">
                    <Ionicons name="cloud-offline-outline" size={32} color="#9CA3AF" />
                    <Text className="mt-2 text-sm text-gray-600 font-cairo-semibold">
                        لا توجد بيانات تحليلية متاحة حالياً
                    </Text>
                    <Text className="mt-1 text-xs text-center text-gray-500 font-cairo">
                        سنقوم بعرض التقارير المتقدمة فور توفر عمليات تداول جديدة.
                    </Text>
                </View>
            )}
        </View>
    );
};

const VolumeAnalysisSection = ({ data }: { data: VolumeAnalysisRecord[] }) => {
    if (!data?.length) {
        return null;
    }

    const sorted = [...data].sort((a, b) => (b.marketValue || 0) - (a.marketValue || 0));
    const maxVolume = Math.max(...sorted.map((item) => item.totalVolume || 0), 1);

    return (
        <View className="mb-6">
            <ReportSectionHeader
                icon="cube-outline"
                title="تحليل الحجم"
                subtitle="أكثر المنتجات تداولاً من حيث الحجم والقيمة"
            />

            <VolumeSummaryCard data={data} />

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
            >
                {sorted.map((item, index) => {
                    const sharePercent = Math.max(
                        8,
                        Math.min(100, ((item.totalVolume || 0) / maxVolume) * 100)
                    );
                    return (
                        <VolumeProductCard
                            key={`${item.productId}-${index}`}
                            item={item}
                            rank={index + 1}
                            sharePercent={sharePercent}
                        />
                    );
                })}
            </ScrollView>
        </View>
    );
};

interface VolumeProductCardProps {
    item: VolumeAnalysisRecord;
    rank: number;
    sharePercent: number;
}

const VolumeProductCard = ({ item, rank, sharePercent }: VolumeProductCardProps) => {
    const initials = getProductInitials(item.productName);
    const clampedShare = Number.isFinite(sharePercent)
        ? Math.max(0, Math.min(sharePercent, 100))
        : 0;

    return (
        <View className="relative mr-4 w-[280px] overflow-hidden rounded-[28px] border border-emerald-900/40 bg-[#030b08] shadow-lg shadow-black/25">
            <View className="absolute -right-6 -top-16 w-32 h-32 rounded-full bg-emerald-500/10" />
            <View className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-emerald-500/5" />

            <View className="px-5 pt-5 pb-4 border-b border-white/5">
                <View className="flex-row justify-between items-start">
                    <View className="flex-1 pr-3">
                        <View className="flex-row items-center">
                            <View className="justify-center items-center mr-3 w-12 h-12 rounded-2xl border border-emerald-500/40 bg-emerald-500/10">
                                <Text className="text-base text-emerald-200 font-cairo-bold">
                                    {initials}
                                </Text>
                            </View>
                            <View className="flex-1">
                                <Text className="text-xs text-emerald-200/80 font-cairo">
                                    {safeGovernorateLabel(item.governorate)}
                                </Text>
                                <Text className="text-base text-white font-cairo-bold mt-0.5" numberOfLines={1}>
                                    {item.productName || '—'}
                                </Text>
                            </View>
                        </View>
                        <View className="flex-row flex-wrap gap-2 mt-3">
                            <InfoChip label={`Top #${rank}`} />
                            <InfoChip label={formatShortDateLabel(item.analysisDate)} subtle />
                        </View>
                    </View>
                    <VolumeShareMeter percent={clampedShare} />
                </View>
            </View>

            <View className="px-5 py-4 border-b border-white/5">
                <View className="flex-row gap-3">
                    <VolumeStatTile label="الحجم (طن)" value={formatNumber(item.totalVolume)} highlight />
                    <VolumeStatTile label="القيمة السوقية" value={formatCurrency(item.marketValue)} />
                </View>
                <View className="flex-row gap-3 mt-3">
                    <VolumeStatTile label="متوسط السعر" value={formatCurrency(item.averagePrice)} />
                    <VolumeStatTile
                        label="عدد العمليات"
                        value={formatNumber(item.transactionCount, {
                            maximumFractionDigits: 0,
                        })}
                    />
                </View>
            </View>

            <View className="flex-row gap-3 items-center px-5 py-4">
                <View className="flex-1">
                    <Text className="text-xs text-white/60 font-cairo">مؤشر النشاط اللحظي</Text>
                    <View className="flex-row gap-2 mt-2">
                        {[0, 1, 2, 3].map((slot) => (
                            <View
                                key={slot}
                                className={`h-2 flex-1 rounded-full ${slot < 3 ? 'bg-emerald-400/70' : 'bg-white/10'
                                    }`}
                            />
                        ))}
                    </View>
                </View>
                <View className="items-end">
                    <Text className="text-[11px] text-white/60 font-cairo">حصة الحجم</Text>
                    <Text className="text-lg text-white font-cairo-bold">
                        {Number.isFinite(clampedShare) ? `${Math.round(clampedShare)}%` : '—'}
                    </Text>
                </View>
            </View>
        </View>
    );
};

interface DateFiltersCardProps {
    startDate: Date | null;
    endDate: Date | null;
    onStartPress: () => void;
    onEndPress: () => void;
    onClear: () => void;
    hasActiveFilters: boolean;
}

const DateFiltersCard = ({
    startDate,
    endDate,
    onStartPress,
    onEndPress,
    onClear,
    hasActiveFilters,
}: DateFiltersCardProps) => (
    <View className="mt-4">
        <View className="flex-row justify-between items-center mb-2">
            <Text className="text-sm text-gray-800 font-cairo-bold">المدى الزمني للتقارير</Text>
            {hasActiveFilters && (
                <TouchableOpacity onPress={onClear}>
                    <Text className="text-xs text-emerald-600 font-cairo-semibold">مسح التواريخ</Text>
                </TouchableOpacity>
            )}
        </View>
        <View className="flex-row gap-3">
            <DateFilterPill label="من" date={startDate} onPress={onStartPress} />
            <DateFilterPill label="إلى" date={endDate} onPress={onEndPress} />
        </View>
    </View>
);

interface DateFilterPillProps {
    label: string;
    date: Date | null;
    onPress: () => void;
}

const DateFilterPill = ({ label, date, onPress }: DateFilterPillProps) => (
    <TouchableOpacity
        onPress={onPress}
        className="flex-row flex-1 justify-between items-center px-4 py-3 bg-white rounded-2xl border border-gray-200"
    >
        <View>
            <Text className="text-[11px] text-gray-500 font-cairo">{label}</Text>
            <Text className="text-sm text-gray-900 font-cairo-bold mt-0.5">
                {formatDateFilterLabel(date)}
            </Text>
        </View>
        <Ionicons name="calendar-outline" size={18} color="#059669" />
    </TouchableOpacity>
);

const VolumeStatTile = ({
    label,
    value,
    highlight = false,
}: {
    label: string;
    value: string;
    highlight?: boolean;
}) => (
    <View
        className={`flex-1 rounded-2xl border px-3 py-3 ${highlight ? 'border-emerald-400/50 bg-emerald-500/5' : 'border-white/10 bg-white/5'
            }`}
    >
        <Text className="text-[11px] text-white/60 font-cairo">{label}</Text>
        <Text
            className={`text-base font-cairo-bold mt-0.5 ${highlight ? 'text-emerald-200' : 'text-white'
                }`}
        >
            {value}
        </Text>
    </View>
);

const InfoChip = ({ label, subtle = false }: { label: string; subtle?: boolean }) => (
    <View
        className={`px-3 py-1 rounded-full border ${subtle ? 'border-white/10 bg-white/5' : 'border-emerald-500/30 bg-emerald-500/10'
            }`}
    >
        <Text
            className={`text-[11px] font-cairo-semibold ${subtle ? 'text-white/70' : 'text-emerald-200'
                }`}
        >
            {label}
        </Text>
    </View>
);

const VolumeShareMeter = ({ percent }: { percent: number }) => {
    const size = 62;
    const strokeWidth = 5;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.max(0, Math.min(percent, 100));
    const dashOffset = circumference - (clamped / 100) * circumference;

    return (
        <View className="items-center">
            <View className="relative">
                <Svg width={size} height={size}>
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke="#34d399"
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={`${circumference} ${circumference}`}
                        strokeDashoffset={dashOffset}
                        fill="none"
                        transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    />
                </Svg>
                <View className="absolute inset-0 justify-center items-center">
                    <Text className="text-xs text-white font-cairo-semibold">
                        {Math.round(clamped)}%
                    </Text>
                </View>
            </View>
            <Text className="text-[11px] text-white/70 font-cairo mt-2">حصة الحجم</Text>
        </View>
    );
};

const PriceAnalysisSection = ({ data }: { data: PriceAnalysisRecord[] }) => {
    if (!data?.length) {
        return null;
    }

    const sorted = [...data].sort((a, b) => (b.averagePrice || 0) - (a.averagePrice || 0));

    return (
        <View className="mb-6">
            <ReportSectionHeader
                icon="trending-up-outline"
                title="تحليل الأسعار"
                subtitle="انماط الأسعار والمتوسطات اليومية"
            />

            <PriceSummaryCard data={data} />

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
            >
                {sorted.map((item, index) => (
                    <View
                        key={`${item.productId}-${index}`}
                        className="p-5 mr-4 w-64 rounded-3xl border border-[#2f1533] bg-[#1b0f1d]"
                    >
                        <View className="flex-row justify-between items-center">
                            <View className="flex-1 mr-3">
                                <Text className="text-xs text-pink-200 font-cairo">
                                    {safeGovernorateLabel(item.governorate)}
                                </Text>
                                <Text className="text-base text-white font-cairo-bold mt-0.5">
                                    {item.productName || '—'}
                                </Text>
                            </View>
                            <View className="justify-center items-center w-9 h-9 rounded-full bg-white/10">
                                <Ionicons name="trending-up" size={18} color="#f472b6" />
                            </View>
                        </View>
                        <Text className="text-[11px] text-pink-100 font-cairo mt-3">
                            {formatShortDateLabel(item.analysisDate)}
                        </Text>
                        <View className="mt-4">
                            <SparklineChart
                                data={[item.minPrice, item.averagePrice, item.maxPrice]}
                                width={160}
                                height={60}
                                lineColor="#fb7185"
                                gradientFrom="rgba(251,113,133,0.3)"
                                gradientTo="rgba(251,113,133,0.05)"
                            />
                        </View>
                        <View className="flex-row justify-between mt-4">
                            <ReportStat
                                label="متوسط السعر"
                                value={formatCurrency(item.averagePrice)}
                                emphasis
                                tone="light"
                            />
                            <ReportStat
                                label="عمليات"
                                value={formatNumber(item.transactionCount, {
                                    maximumFractionDigits: 0,
                                })}
                                tone="light"
                            />
                        </View>
                        <View className="flex-col mt-4">
                            <View className="flex-1">
                                <RangeBadge label="أدنى" value={formatCurrency(item.minPrice)} tone="down" />
                            </View>
                            <View className="flex-1 mt-3">
                                <RangeBadge label="أعلى" value={formatCurrency(item.maxPrice)} tone="up" />
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
};

const SupplyDemandSection = ({ data }: { data: SupplyDemandRecord[] }) => {
    if (!data?.length) {
        return null;
    }

    return (
        <View className="mb-6">
            <ReportSectionHeader
                icon="pulse-outline"
                title="تحليل العرض والطلب"
                subtitle="توازن السوق ومؤشرات الاستقرار"
            />

            <SupplyDemandSummaryCard data={data} />

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
            >
                {data.map((item, index) => {
                    const statusStyles = getMarketStatusStyles(item.marketStatus);
                    return (
                        <View
                            key={`${item.productName}-${index}`}
                            className="p-5 mr-4 w-64 rounded-3xl border border-[#1b2337] bg-[#0d1322]"
                        >
                            <Text className="text-xs text-slate-300 font-cairo">
                                {safeGovernorateLabel(item.governorate)}
                            </Text>
                            <Text className="text-base text-white font-cairo-bold mt-0.5">
                                {item.productName || '—'}
                            </Text>
                            <View className="flex-col justify-between mt-4">
                                <ReportStat
                                    label="العرض"
                                    value={formatNumber(item.totalSupply)}
                                    tone="light"
                                />
                                <ReportStat
                                    label="الطلب"
                                    value={formatNumber(item.totalDemand)}
                                    tone="light"
                                />
                            </View>
                            <View className="mt-4">
                                <BalanceMeter ratio={item.supplyDemandRatio} />
                            </View>
                            <View className="flex-row justify-between items-center mt-4">
                                <View className={`px-3 py-1 rounded-full border ${statusStyles.badge}`}>
                                    <Text className={`text-xs font-cairo-semibold ${statusStyles.text}`}>
                                        {item.marketStatus || 'غير محدد'}
                                    </Text>
                                </View>
                                <View className="items-end">
                                    <Text className="text-[11px] text-slate-400 font-cairo">نسبة التوازن</Text>
                                    <Text className="text-base text-white font-cairo-bold">
                                        {formatRatio(item.supplyDemandRatio)}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const VolumeSummaryCard = ({ data }: { data: VolumeAnalysisRecord[] }) => {
    if (!data?.length) {
        return null;
    }

    const sorted = [...data].sort((a, b) => (b.marketValue || 0) - (a.marketValue || 0));
    const chartData = sorted.slice(0, 6).map((item) => item.totalVolume || 0);
    const totalVolume = data.reduce((sum, item) => sum + (item.totalVolume || 0), 0);
    const totalMarketValue = data.reduce((sum, item) => sum + (item.marketValue || 0), 0);
    const leader = sorted[0];

    return (
        <View className="p-5 mb-4 rounded-3xl border border-[#064e3b] bg-[#052e16]">
            <View className="flex-row justify-between">
                <View className="flex-1 mr-6">
                    <Text className="text-xs text-emerald-200 font-cairo">إجمالي الحجم</Text>
                    <Text className="mt-1 text-2xl text-white font-cairo-bold">
                        {formatNumber(totalVolume, { maximumFractionDigits: 0 })} طن
                    </Text>
                    <Text className="mt-2 text-xs text-emerald-100 font-cairo">
                        القيمة السوقية {formatCurrency(totalMarketValue)}
                    </Text>
                </View>
                {leader && (
                    <View className="w-40">
                        <Text className="text-[11px] text-emerald-100 font-cairo">الأكثر نشاطاً</Text>
                        <Text className="mt-1 text-base text-white font-cairo-bold">
                            {leader.productName || '—'}
                        </Text>
                        <Text className="mt-1 text-xs text-emerald-200 font-cairo">
                            {formatNumber(leader.totalVolume)} طن ·{' '}
                            {formatNumber(leader.transactionCount, { maximumFractionDigits: 0 })} عمليات
                        </Text>
                    </View>
                )}
            </View>
            <View className="mt-6">
                <SparklineChart
                    data={chartData}
                    lineColor="#34d399"
                    gradientFrom="rgba(74,222,128,0.35)"
                    gradientTo="rgba(16,185,129,0.05)"
                    height={90}
                />
            </View>
        </View>
    );
};

const PriceSummaryCard = ({ data }: { data: PriceAnalysisRecord[] }) => {
    if (!data?.length) {
        return null;
    }

    const sorted = [...data].sort((a, b) => (b.averagePrice || 0) - (a.averagePrice || 0));
    const chartData = sorted.slice(0, 6).map((item) => item.averagePrice || 0);
    const averagePrice =
        data.reduce((sum, item) => sum + (item.averagePrice || 0), 0) / data.length || 0;
    const minPrice = Math.min(...data.map((item) => item.minPrice || 0));
    const maxPrice = Math.max(...data.map((item) => item.maxPrice || 0));

    return (
        <View className="p-5 mb-4 rounded-3xl border border-[#381730] bg-[#1d0b19]">
            <View className="flex-row justify-between">
                <View className="flex-1 mr-6">
                    <Text className="text-xs text-pink-200 font-cairo">متوسط الأسعار العام</Text>
                    <Text className="mt-1 text-2xl text-white font-cairo-bold">
                        {formatCurrency(averagePrice)}
                    </Text>
                    <Text className="mt-2 text-xs text-pink-200 font-cairo">
                        من {formatCurrency(minPrice)} إلى {formatCurrency(maxPrice)}
                    </Text>
                </View>
                <View className="items-end w-32">
                    <Text className="text-[11px] text-pink-100 font-cairo">الأعلى سعراً</Text>
                    <Text className="mt-1 text-base text-white font-cairo-bold">
                        {sorted[0]?.productName || '—'}
                    </Text>
                    <Text className="mt-1 text-xs text-pink-200 font-cairo">
                        {formatCurrency(sorted[0]?.averagePrice)}
                    </Text>
                </View>
            </View>
            <View className="mt-6">
                <SparklineChart
                    data={chartData}
                    lineColor="#fb7185"
                    gradientFrom="rgba(251,113,133,0.35)"
                    gradientTo="rgba(251,113,133,0.05)"
                    height={90}
                />
            </View>
        </View>
    );
};

const SupplyDemandSummaryCard = ({ data }: { data: SupplyDemandRecord[] }) => {
    if (!data?.length) {
        return null;
    }

    const balanced = data.filter((item) => item.marketStatus?.toLowerCase() === 'balanced').length;
    const shortage = data.filter((item) => item.marketStatus?.toLowerCase() === 'shortage').length;
    const surplus = data.filter((item) => item.marketStatus?.toLowerCase() === 'surplus').length;
    const avgRatio =
        data.reduce((sum, item) => sum + (item.supplyDemandRatio || 0), 0) / data.length || 0;

    return (
        <View className="p-5 mb-4 rounded-3xl border border-[#1f2937] bg-[#0b1220]">
            <View className="flex-row justify-between">
                <View className="flex-1 mr-4">
                    <Text className="text-xs text-slate-300 font-cairo">متوسط نسبة التوازن</Text>
                    <Text className="mt-1 text-2xl text-white font-cairo-bold">
                        {formatRatio(avgRatio)}
                    </Text>
                    <Text className="mt-2 text-xs text-slate-400 font-cairo">
                        {balanced} متوازن · {surplus} فائض · {shortage} عجز
                    </Text>
                </View>
                <View className="items-end">
                    <View className="flex-row items-center mb-1">
                        <View className="w-2 h-2 ml-2 rounded-full bg-[#22d3ee]" />
                        <Text className="text-[11px] text-slate-300 font-cairo">العرض</Text>
                    </View>
                    <View className="flex-row items-center">
                        <View className="w-2 h-2 ml-2 rounded-full bg-[#fb923c]" />
                        <Text className="text-[11px] text-slate-300 font-cairo">الطلب</Text>
                    </View>
                </View>
            </View>
            <View className="mt-5">
                <SupplyDemandChart data={data} />
            </View>
        </View>
    );
};

interface SparklineChartProps {
    data: (number | undefined)[];
    width?: number;
    height?: number;
    lineColor?: string;
    gradientFrom?: string;
    gradientTo?: string;
}

const SparklineChart = ({
    data,
    width,
    height = 80,
    lineColor = '#34d399',
    gradientFrom = 'rgba(16,185,129,0.35)',
    gradientTo = 'rgba(16,185,129,0.05)',
}: SparklineChartProps) => {
    const { width: windowWidth } = useWindowDimensions();
    const gradientId = useMemo(() => `sparkline-${Math.random().toString(36).slice(2)}`, []);
    const chartWidth = width ?? Math.min(windowWidth - 80, 320);
    const sanitized = data?.map((value) => Number(value)).filter((value) => Number.isFinite(value)) ?? [];

    if (!sanitized.length || chartWidth <= 0 || height <= 0) {
        return null;
    }
    const min = Math.min(...sanitized);
    const max = Math.max(...sanitized);
    const range = max - min;
    const points = sanitized.map((value, index) => {
        const ratio = sanitized.length === 1 ? 0 : index / (sanitized.length - 1);
        const normalized = range === 0 ? 0.5 : (value - min) / range;
        const x = ratio * chartWidth;
        const y = height - normalized * height;
        return { x, y };
    });

    const linePath = points.map((point, idx) => `${idx === 0 ? 'M' : 'L'}${point.x} ${point.y}`).join(' ');
    const areaPath = `${linePath} L ${chartWidth} ${height} L 0 ${height} Z`;

    return (
        <Svg width={chartWidth} height={height}>
            <Defs>
                <SvgLinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={gradientFrom} />
                    <Stop offset="1" stopColor={gradientTo} />
                </SvgLinearGradient>
            </Defs>
            <Path d={areaPath} fill={`url(#${gradientId})`} opacity={0.7} />
            <Path
                d={linePath}
                stroke={lineColor}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
        </Svg>
    );
};

const SupplyDemandChart = ({ data }: { data: SupplyDemandRecord[] }) => {
    const { width } = useWindowDimensions();
    const chartData = data
        ?.filter(
            (item) =>
                Number.isFinite(item.totalSupply) &&
                Number.isFinite(item.totalDemand) &&
                (item.totalSupply || item.totalDemand)
        )
        .slice(0, 6) ?? [];

    if (!chartData.length) {
        return null;
    }

    const chartWidth = Math.min(width - 80, 340);
    const chartHeight = 150;
    const plotHeight = chartHeight - 40;
    const slotWidth = chartWidth / chartData.length;
    const maxValue = Math.max(
        ...chartData.map((item) => Math.max(item.totalSupply || 0, item.totalDemand || 0)),
        1
    );

    return (
        <View style={{ width: chartWidth }}>
            <Svg width={chartWidth} height={chartHeight}>
                {chartData.map((item, index) => {
                    const x = index * slotWidth + slotWidth * 0.2;
                    const supplyHeight = Math.max(2, ((item.totalSupply || 0) / maxValue) * plotHeight);
                    const demandHeight = Math.max(2, ((item.totalDemand || 0) / maxValue) * plotHeight);

                    return (
                        <React.Fragment key={`${item.productName}-${index}`}>
                            <Rect
                                x={x}
                                y={chartHeight - supplyHeight - 25}
                                width={slotWidth * 0.25}
                                height={supplyHeight}
                                rx={6}
                                fill="#22d3ee"
                            />
                            <Rect
                                x={x + slotWidth * 0.3}
                                y={chartHeight - demandHeight - 25}
                                width={slotWidth * 0.25}
                                height={demandHeight}
                                rx={6}
                                fill="#fb923c"
                            />
                        </React.Fragment>
                    );
                })}
            </Svg>

            <View className="flex-row mt-3" style={{ width: chartWidth }}>
                {chartData.map((item, index) => (
                    <View
                        key={`${item.productName}-label-${index}`}
                        style={{ width: slotWidth }}
                        className="px-1"
                    >
                        <Text
                            className="text-[11px] text-slate-100 font-cairo text-center leading-[14px]"
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {item.productName || '—'}
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
};

const BalanceMeter = ({ ratio }: { ratio?: number }) => {
    const normalized = Math.max(0, Math.min(ratio ?? 0, 2));
    const percentage = (normalized / 2) * 100;
    const tone = (ratio ?? 0) >= 1 ? 'bg-emerald-400' : 'bg-rose-400';

    return (
        <View className="overflow-hidden h-2 rounded-full bg-white/10">
            <View style={{ width: `${percentage}%` }} className={`h-full ${tone}`} />
        </View>
    );
};

const ReportSectionHeader = ({ icon, title, subtitle }: { icon: IoniconName; title: string; subtitle: string }) => (
    <View className="mb-3">
        <View className="flex-row items-center">
            <View className="justify-center items-center mr-3 w-10 h-10 bg-emerald-50 rounded-full">
                <Ionicons name={icon} size={18} color="#047857" />
            </View>
            <View>
                <Text className="text-base text-gray-900 font-cairo-bold">{title}</Text>
                <Text className="text-xs text-gray-500 font-cairo">{subtitle}</Text>
            </View>
        </View>
    </View>
);

const ReportStat = ({
    label,
    value,
    emphasis = false,
    tone = 'dark',
}: {
    label: string;
    value: string;
    emphasis?: boolean;
    tone?: 'light' | 'dark';
}) => {
    const labelColor = tone === 'light' ? 'text-white/70' : 'text-gray-500';
    let valueColor = tone === 'light' ? 'text-white' : 'text-gray-900';

    if (emphasis) {
        valueColor = tone === 'light' ? 'text-emerald-300' : 'text-emerald-600';
    }

    return (
        <View>
            <Text className={`text-[11px] font-cairo ${labelColor}`}>{label}</Text>
            <Text className={`text-base font-cairo-bold mt-0.5 ${valueColor}`}>
                {value}
            </Text>
        </View>
    );
};

const RangeBadge = ({ label, value, tone }: { label: string; value: string; tone: 'up' | 'down' | 'neutral' }) => {
    const toneStyles =
        tone === 'up'
            ? { bg: 'bg-emerald-50 border-emerald-100', text: 'text-emerald-700' }
            : tone === 'down'
                ? { bg: 'bg-amber-50 border-amber-100', text: 'text-amber-700' }
                : { bg: 'bg-gray-100 border-gray-200', text: 'text-gray-600' };

    return (
        <View className={`rounded-2xl border ${toneStyles.bg} p-3`}>
            <Text className={`text-[11px] font-cairo ${toneStyles.text}`}>{label}</Text>
            <Text className="mt-1 text-base text-gray-900 font-cairo-bold">{value}</Text>
        </View>
    );
};
