import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    Modal,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ServiceCard from './ServiceCard';

type ServiceDetailKey =
    | 'delivery'
    | 'farmerSupport'
    | 'quality'
    | 'storage'
    | 'seeds'
    | 'agriServices'
    | 'pesticides'
    | 'fertilizers';

type ServiceDetailSection = {
    title: string;
    description?: string;
    items?: string[];
};

type ServiceDetail = {
    title: string;
    subtitle?: string;
    description?: string;
    sections: ServiceDetailSection[];
};

type ServiceDefinition = {
    id: string;
    title: string;
    icon: React.ReactNode;
    detailKey: ServiceDetailKey;
};

const services: ServiceDefinition[] = [
    {
        id: '1',
        title: 'خدمات التوصيل',
        icon: <Ionicons name="car-outline" size={28} color="#16A34A" />,
        detailKey: 'delivery',
    },
    {
        id: '2',
        title: 'دعم المزارعين',
        icon: <Ionicons name="people-outline" size={28} color="#16A34A" />,
        detailKey: 'farmerSupport',
    },
    {
        id: '3',
        title: 'خدمات فحص الجودة',
        icon: <Ionicons name="shield-checkmark-outline" size={28} color="#16A34A" />,
        detailKey: 'quality',
    },
    {
        id: '4',
        title: 'خدمات التخزين',
        icon: <Ionicons name="cube-outline" size={28} color="#16A34A" />,
        detailKey: 'storage',
    },
    {
        id: '5',
        title: 'بذور',
        icon: <Ionicons name="leaf-outline" size={28} color="#16A34A" />,
        detailKey: 'seeds',
    },
    {
        id: '6',
        title: 'خدمات زراعية',
        icon: <Ionicons name="hardware-chip-outline" size={28} color="#16A34A" />,
        detailKey: 'agriServices',
    },
    {
        id: '7',
        title: 'المبيدات الحشرية',
        icon: <Ionicons name="flask-outline" size={28} color="#16A34A" />,
        detailKey: 'pesticides',
    },
    {
        id: '8',
        title: 'الأسمدة الزراعية',
        icon: <Ionicons name="nutrition-outline" size={28} color="#16A34A" />,
        detailKey: 'fertilizers',
    },
];

const serviceDetails: Record<ServiceDetailKey, ServiceDetail> = {
    delivery: {
        title: 'خدمات التوصيل',
        subtitle: 'فلاح + تاجر',
        sections: [
            {
                title: 'رأس الصفحة',
                items: [
                    'فلترة بحسب المحافظات مع بطاقة ملخّص تعرض عدد الناقلين المتوفرين وزمن الوصول التقديري.',
                    'عرض عقود التوريد مع المؤسسات العامة الحكومية وإمكانية استعراضها بسرعة.',
                ],
            },
            {
                title: 'فلاتر',
                items: ['نوع الشحنة (طازج/مبرّد).', 'الوزن أو الحجم.', 'نافذة زمنية للوصول.'],
            },
            {
                title: 'قائمة مزوّدي التوصيل',
                items: ['بطاقات تعرض السعر التقديري وزمن الوصول ونوع المركبة والتقييم.'],
            },
            {
                title: 'ملخص بيانات النقل',
                items: ['مسارات النقل ونقاط الالتقاط والتسليم والزمن والمسافة المتوسطة ومتوسط الأسعار.'],
            },
            {
                title: 'حاسبة تكلفة/زمن',
                items: ['إدخال العنوان والوزن أو الحجم وحالة التبريد للحصول على تكلفة وزمن متوقعين.'],
            },
            {
                title: 'تتبّع الشحنة',
                items: ['مراحل الاستلام والانطلاق والطريق والتسليم مع إثبات بالباركود أو الصور.'],
            },
            {
                title: 'إجراءات',
                items: [
                    'اطلب الآن أو جدولة طلب نقل لاحقاً.',
                    'عرض مسارات النقل الاعتيادية ومواقع التسليم والاستلام.',
                    'الوصول إلى نقاط التجميع والنقل المعتمدة.',
                ],
            },
            {
                title: 'ميزات أخرى',
                items: [
                    'تنبيهات التأخير وتوصية بمندوب بديل.',
                    'خيارات التخفيض عند الدمج مع شحنات قريبة.',
                ],
            },
        ],
    },
    farmerSupport: {
        title: 'دعم المزارعين',
        subtitle: 'دعم وإرشاد وتمويل ومعدات',
        sections: [
            {
                title: 'رأس الصفحة',
                items: ['بطاقة فلاح تضم الحقول أو المحاصيل وآخر نتائج الفحوص وإرشادات موسمية مخصصة.'],
            },
            {
                title: 'الخدمات',
                items: [
                    'الإرشاد الذكي: توصيات حسب المحصول والموقع.',
                    'التمويل والخدمات: طلب سلفة موسمية والتسجيل بالصندوق الزراعي وطلب دعم المواد الأساسية.',
                    'بنك المعدات: حجز المعدات الحكومية أو التعاونيات (حراثة/حصاد/عمالة موسمية) مع تقويم التوافر.',
                    'قناة دروس سريعة: فيديوهات قصيرة ونشرات.',
                    'ربط مباشر بمراكز الإرشاد الحكومية لجدولة كشف مهندس أو لجنة.',
                    'تنبيهات الآفات والتنبيهات الإرشادية الموجهة حسب الموقع والمحصول.',
                ],
            },
            {
                title: 'إجراءات',
                items: [
                    'حجز مهندس زراعي.',
                    'تقديم طلب تمويل أو برامج دعم.',
                    'حجز معدات أو تصفح بوابة الدعم الزراعي.',
                    'الانضمام إلى تعاونيات قريبة والحصول على علامة تعاونية موحّدة.',
                ],
            },
        ],
    },
    quality: {
        title: 'خدمات فحص الجودة',
        subtitle: 'مختبرات وشهادات',
        sections: [
            {
                title: 'الرأس',
                items: ['عرض حالة عينات الشحنات قيد الفحص مع زمن إنجاز متوقع.'],
            },
            {
                title: 'كتالوج الفحوص',
                items: ['متبقيات مبيدات.', 'تحاليل ميكروبيولوجية.', 'قياسات فيزيائية.', 'شهادات تصدير.'],
            },
            {
                title: 'شهادات رسمية',
                items: ['إصدار أو تجديد شهادات التصدير وربطها تلقائياً بالشحنة.'],
            },
            {
                title: 'حجز سحب عيّنة',
                items: ['تحديد الموقع أو المزرعة أو نوع المحصول لجدولة السحب.'],
            },
            {
                title: 'النتائج والشهادات',
                items: ['عرض النتائج بصيغة PDF أو QR مع إمكانية المشاركة أو الحفظ في ملف المنتج.'],
            },
            {
                title: 'إجراءات',
                items: [
                    'طلب الفحص عبر بوابة مخبر الجودة المركزي.',
                    'جدولة استلام عيّنة أو إعادة اختبار أو طلب استشارة خاصة.',
                    'الحصول على شهادات رسمية للتصدير واعتماد المزرعة والتعاقد مع المصانع.',
                ],
            },
        ],
    },
    storage: {
        title: 'خدمات التخزين',
        subtitle: 'فلاح + تاجر',
        sections: [
            {
                title: 'رأس الصفحة',
                items: ['عرض المخازن والشركات المتوفرة والسعة المتاحة مع فلترة بحسب نوع المنتج.'],
            },
            {
                title: 'الخدمات',
                items: ['تخزين مبرّد أو مجمّد أو جاف مع تقارير تبريد محدثة.'],
            },
            {
                title: 'مخازن حكومية',
                items: ['إتاحة مستودعات التبريد الحكومية وأسواق الجملة العامة بالحجز المباشر.'],
            },
            {
                title: 'حجز مساحة',
                items: [
                    'تحديد الموقع أو المخزن والصنف أو الدرجة أو الكمية.',
                    'اختيار المدى الحراري ومدة التخزين وطلب خدمات إضافية (فرز/تعبئة).',
                ],
            },
            {
                title: 'المخزون والسجلات',
                items: [
                    'عرض بيانات الدفعات المخزنة (تاريخ الدخول والوقت المتبقي).',
                    'مراقبة مستشعرات الحرارة والرطوبة اللحظية المرتبطة بالتطبيق.',
                    'حفظ مستندات الدفعة من صور وفحوص وأرقام تتبع.',
                ],
            },
            {
                title: 'إجراءات',
                items: [
                    'طلب حجز أو جدولة استلام.',
                    'طلب خدمات إضافية (فرز، تعبئة، تبخير).',
                    'مشاركة سجل الدفعة مع تاجر أو عرضه بالصفحة الرئيسية.',
                ],
            },
        ],
    },
    seeds: {
        title: 'بذور',
        sections: [
            {
                title: 'رأس الصفحة',
                items: ['إبراز الأصناف المعتمدة رسمياً ومواعيد الزراعة المثلى حسب المنطقة.'],
            },
            {
                title: 'كتالوج البذور',
                items: ['تفاصيل الصنف والملاءمة المناخية والتربة ومقاومة الآفات.'],
            },
            {
                title: 'التوافر والحجز',
                items: ['حجز من المراكز الحكومية أو المعتمدة وطلب مسبق للموسم القادم.'],
            },
            {
                title: 'مراجعات وتجارب',
                items: ['تقييمات مزارعين وخبراء زراعيين.'],
            },
            {
                title: 'خدمة الحاسبة',
                items: ['حساب كلفة البذار بالدونم والتكاليف والجدوى المتوقعة والإنتاجية.'],
            },
            {
                title: 'إجراءات',
                items: [
                    'اطلب الآن أو احجز موسم.',
                    'مراسلة المورد وطلب خدمات استشارية زراعية خاصة.',
                    'الانضمام لبنك البذور الوطني وبرامج الدعم الحكومي للوصول إلى أفضل الأصناف.',
                    'الوصول إلى مكتبة الإرشاد الرقمية لوزارة الزراعة وتصفح المنتجات.',
                ],
            },
        ],
    },
    agriServices: {
        title: 'خدمات زراعية',
        subtitle: 'رش، تقليم، ري، حصاد',
        sections: [
            {
                title: 'رأس الصفحة',
                items: ['فلترة المحافظة والمنطقة مع إبراز فرق الخدمة المتاحة اليوم.'],
            },
            {
                title: 'كتالوج الخدمات',
                items: ['رش مبيدات، تسميد ورقي، تقليم، حراثة، حصاد، تركيب ري تنقيط، يد عاملة.'],
            },
            {
                title: 'إجراءات',
                items: [
                    'حجز خدمة أو طلب معاينة ميدانية.',
                    'إبرام عقد موسمي أو الاشتراك في حملات الوقاية الرسمية (آفات/أمراض).',
                ],
            },
            {
                title: 'الطلب والجدولة',
                items: ['اختيار الشركة أو مقدم الخدمة وتحديد النافذة الزمنية والمعدات المطلوبة.'],
            },
            {
                title: 'التوصيات والتقييمات',
                items: ['عرض توصيات وتقييمات مقدمي الخدمات وتصفح الباقات المتاحة.'],
            },
        ],
    },
    pesticides: {
        title: 'المبيدات الحشرية',
        sections: [
            {
                title: 'رأس الصفحة',
                items: [
                    'تنبيهات وتعليمات فترات الأمان مع أحدث تحديثات الاعتماد الوزارية.',
                    'توصيات مقاومة الآفات بحسب المنطقة والمحصول مع اقتراح الموردين المعتمدين.',
                ],
            },
            {
                title: 'الإرشاد',
                items: ['اختيار المحصول والآفة للحصول على مبيد معتمد مع الجرعة والتركيز المناسبين.'],
            },
            {
                title: 'بطاقة المبيد',
                items: ['المادة الفعّالة، التوافق، فترة الأمان، طريقة التحضير، وبدائل أقل خطورة.'],
            },
            {
                title: 'إدارة الرش',
                items: ['سجل عمليات وتنبيهات المواعيد والتحذير من تعارضات الخلط.'],
            },
            {
                title: 'إجراءات',
                items: ['اطلب الآن أو استشر مختصاً.', 'أضف للسجل وتصفح المنتجات المتاحة.'],
            },
        ],
    },
    fertilizers: {
        title: 'الأسمدة الزراعية',
        sections: [
            {
                title: 'الرأس',
                items: ['توصيات وبرامج الدعم من وزارة الزراعة.'],
            },
            {
                title: 'مؤشرات التوازن',
                items: ['عرض مؤشر التوازن وآخر تحليل تربة وتنبيه توقيت التسميد بناءً على الطقس والموسم.'],
            },
            {
                title: 'توصية آلية',
                items: [
                    'إدخال تحليل التربة أو نوع المحصول للحصول على جرعات وجدول تطبيق ونسبة العائد المتوقعة.',
                ],
            },
            {
                title: 'كتالوج الأسمدة',
                items: ['عرض المنتجات المتوفرة في المراكز المعتمدة.'],
            },
            {
                title: 'طلب أسمدة مخصصة',
                items: ['إنشاء تركيبة وحفظها كخطة تسميد وطلب توريد دوري.'],
            },
            {
                title: 'توزيع حكومي',
                items: ['ربط الأسمدة المدعومة بالقنوات الحكومية والمخصصات المناسبة.'],
            },
            {
                title: 'إجراءات',
                items: [
                    'طلب تحليل تربة أو رفع تحليل جاهز.',
                    'حساب الجرعة وطلب السماد أو الخلطة.',
                    'التسجيل في المخصصات الحكومية وتصفح المنتجات.',
                ],
            },
        ],
    },
};

export default function ServicesCardContainer() {
    const [selectedKey, setSelectedKey] = useState<ServiceDetailKey | null>(null);
    const [isSheetVisible, setIsSheetVisible] = useState(false);

    const handleServicePress = useCallback((detailKey: ServiceDetailKey) => {
        setSelectedKey(detailKey);
        setIsSheetVisible(true);
    }, []);

    const handleCloseSheet = useCallback(() => {
        setIsSheetVisible(false);
    }, []);

    useEffect(() => {
        if (isSheetVisible) return;
        const timeout = setTimeout(() => {
            setSelectedKey(null);
        }, 250);
        return () => clearTimeout(timeout);
    }, [isSheetVisible]);

    const activeDetail = selectedKey ? serviceDetails[selectedKey] : null;
    const sheetVisible = isSheetVisible && !!activeDetail;

    return (
        <View className="px-4 mb-6">
            <View className="mb-4">
                <Text className="text-xl text-left text-gray-900 font-cairo-bold">خدماتنا</Text>
                <Text className="mt-1 text-sm text-left text-gray-500 font-cairo">
                    اختر الخدمة لاستعراض المحتوى التفصيلي والإجراءات المتاحة
                </Text>
            </View>
            <View className="flex-row flex-wrap justify-between">
                {services.map((service) => (
                    <ServiceCard
                        key={service.id}
                        service={service}
                        onPress={() => handleServicePress(service.detailKey)}
                    />
                ))}
            </View>
            <ServiceDetailsSheet visible={sheetVisible} detail={activeDetail} onClose={handleCloseSheet} />
        </View>
    );
}

interface ServiceDetailsSheetProps {
    visible: boolean;
    detail: ServiceDetail | null;
    onClose: () => void;
}

function ServiceDetailsSheet({ visible, detail, onClose }: ServiceDetailsSheetProps) {
    const insets = useSafeAreaInsets();
    const slideAnim = useRef(new Animated.Value(600)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 200,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.spring(slideAnim, {
                    toValue: 0,
                    tension: 65,
                    friction: 16,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 180,
                    easing: Easing.in(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 600,
                    duration: 200,
                    easing: Easing.in(Easing.ease),
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible, fadeAnim, slideAnim]);

    if (!visible || !detail) {
        return null;
    }

    return (
        <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
            <View style={{ flex: 1 }}>
                <Animated.View
                    style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: 0,
                        right: 0,
                        backgroundColor: 'rgba(0,0,0,0.45)',
                        opacity: fadeAnim,
                    }}
                >
                    <Pressable style={{ flex: 1 }} onPress={onClose} />
                </Animated.View>

                <Animated.View
                    style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: '#fff',
                        borderTopLeftRadius: 28,
                        borderTopRightRadius: 28,
                        paddingBottom: Math.max(insets.bottom, 24),
                        transform: [{ translateY: slideAnim }],
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: -6 },
                        shadowOpacity: 0.15,
                        shadowRadius: 16,
                        elevation: 24,
                        maxHeight: '70%',
                    }}
                >
                    <View style={{ alignItems: 'center', paddingVertical: 10 }}>
                        <View
                            style={{
                                width: 48,
                                height: 5,
                                borderRadius: 999,
                                backgroundColor: '#d1d5db',
                            }}
                        />
                    </View>

                    <View
                        style={{
                            paddingHorizontal: 20,
                            paddingBottom: 16,
                        }}
                    >
                        <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <View style={{ flex: 1 }}>
                                <Text
                                    style={{
                                        fontSize: 22,
                                        color: '#111827',
                                        fontFamily: 'Cairo-Bold',
                                        textAlign: 'right',
                                    }}
                                >
                                    {detail.title}
                                </Text>
                            </View>

                            <Pressable
                                onPress={onClose}
                                hitSlop={16}
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 18,
                                    backgroundColor: '#f3f4f6',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginLeft: 12,
                                }}
                            >
                                <Ionicons name="close" size={20} color="#4b5563" />
                            </Pressable>
                        </View>
                    </View>

                    <ScrollView
                        style={{ flex: 1 }}
                        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, alignItems: 'center' }}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Coming Soon Icon */}
                        <View
                            style={{
                                width: 120,
                                height: 120,
                                borderRadius: 60,
                                backgroundColor: '#FEF3C7',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginTop: 20,
                                marginBottom: 24,
                            }}
                        >
                            <Ionicons name="time-outline" size={56} color="#F59E0B" />
                        </View>

                        {/* Coming Soon Text */}
                        <Text
                            style={{
                                fontSize: 24,
                                color: '#111827',
                                fontFamily: 'Cairo-Bold',
                                textAlign: 'center',
                                marginBottom: 12,
                            }}
                        >
                            قريباً
                        </Text>

                        <Text
                            style={{
                                fontSize: 16,
                                color: '#6B7280',
                                fontFamily: 'Cairo-Regular',
                                textAlign: 'center',
                                lineHeight: 28,
                                marginBottom: 24,
                            }}
                        >
                            نعمل على تطوير هذه الخدمة لتقديم أفضل تجربة لك
                        </Text>

                        {/* Features Preview */}
                        <View style={{ width: '100%', marginTop: 8 }}>
                            <Text
                                style={{
                                    fontSize: 16,
                                    color: '#111827',
                                    fontFamily: 'Cairo-Bold',
                                    textAlign: 'left',
                                    marginBottom: 16,
                                }}
                            >
                                ما يمكنك توقعه:
                            </Text>

                            {[
                                'خدمات متكاملة وموثوقة',
                                'واجهة سهلة الاستخدام',
                                'دعم فني متواصل',
                                'أسعار تنافسية ومناسبة',
                            ].map((feature, index) => (
                                <View
                                    key={index}
                                    style={{
                                        flexDirection: 'row-reverse',
                                        alignItems: 'center',
                                        marginBottom: 12,
                                        backgroundColor: '#F9FAFB',
                                        padding: 12,
                                        borderRadius: 12,
                                    }}
                                >
                                    <Text
                                        style={{
                                            flex: 1,
                                            fontSize: 14,
                                            color: '#374151',
                                            fontFamily: 'Cairo-SemiBold',
                                            textAlign: 'left',
                                        }}
                                    >
                                        {feature}
                                    </Text>
                                    <View
                                        style={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: 16,
                                            backgroundColor: '#D1FAE5',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginRight: 12,
                                        }}
                                    >
                                        <Ionicons name="checkmark" size={18} color="#059669" />
                                    </View>

                                </View>
                            ))}
                        </View>

                        {/* Info Note */}
                        <View
                            style={{
                                width: '100%',
                                backgroundColor: '#EFF6FF',
                                padding: 16,
                                borderRadius: 16,
                                marginTop: 24,
                                borderWidth: 1,
                                borderColor: '#DBEAFE',
                            }}
                        >
                            <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-start' }}>
                                <Ionicons name="information-circle" size={20} color="#3B82F6" style={{ marginLeft: 8 }} />
                                <Text
                                    style={{
                                        flex: 1,
                                        fontSize: 13,
                                        color: '#1E40AF',
                                        fontFamily: 'Cairo-Regular',
                                        textAlign: 'left',
                                        lineHeight: 22,
                                    }}
                                >
                                    سيتم إعلامك فور توفر هذه الخدمة. تابع التحديثات للحصول على أحدث المعلومات.
                                </Text>
                            </View>
                        </View>
                    </ScrollView>
                </Animated.View>
            </View>
        </Modal>
    );
}
