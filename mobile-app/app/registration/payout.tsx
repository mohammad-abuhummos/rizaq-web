import { addPayoutAccount, completeRegistrationStep5, getPayoutAccounts, setDefaultPayout, submitRegistration } from '@/services/registration';
import { clearRegistrationId, getRegistrationId } from '@/storage/registration-storage';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const PAYOUT_TYPES = [
    { id: 1, label: 'حساب بنكي', labelEn: 'Bank Account', icon: 'business-outline' },
    { id: 2, label: 'محفظة إلكترونية', labelEn: 'E-Wallet', icon: 'wallet-outline' },
    { id: 3, label: 'نقدي', labelEn: 'Cash', icon: 'cash-outline' },
];

export default function PayoutScreen() {
    const [registrationId, setRegistrationId] = useState<string | null>(null);
    const [payouts, setPayouts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [completing, setCompleting] = useState(false);

    // Modal State
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedType, setSelectedType] = useState(PAYOUT_TYPES[0]);
    const [providerName, setProviderName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [iban, setIban] = useState('');
    const [isDefault, setIsDefault] = useState<boolean>(true);

    useEffect(() => {
        getRegistrationId().then(setRegistrationId);
    }, []);

    const fetchPayouts = useCallback(async () => {
        if (!registrationId) return;
        try {
            const res = await getPayoutAccounts(registrationId);
            if ((res as any)?.success && Array.isArray((res as any)?.data)) {
                setPayouts((res as any).data);
            } else if (Array.isArray(res)) {
                setPayouts(res);
            }
        } catch { }
    }, [registrationId]);

    useEffect(() => {
        if (!registrationId) return;
        fetchPayouts();
    }, [registrationId, fetchPayouts]);

    const initiateAdd = () => {
        setProviderName('');
        setAccountNumber('');
        setIban('');
        setIsDefault(payouts.length === 0); // Default if it's the first one
        setShowAddModal(true);
    };

    const onAdd = async () => {
        if (!registrationId) return Alert.alert('خطأ', 'جلسة التسجيل مفقودة');
        if (!providerName || !accountNumber) {
            Alert.alert('خطأ', 'الرجاء ملء اسم المزود ورقم الحساب');
            return;
        }
        setLoading(true);
        try {
            const res = await addPayoutAccount({
                registrationId,
                type: selectedType.id,
                providerName,
                accountNumber,
                iban: iban || '',
                isDefault,
            });
            if (res.success) {
                Alert.alert('تم الحفظ', 'تم إضافة حساب الدفع بنجاح');
                setShowAddModal(false);
                fetchPayouts();
            }
        } catch (e: any) {
            Alert.alert('خطأ', e?.message || 'فشل حفظ حساب الدفع');
        } finally {
            setLoading(false);
        }
    };

    const onSetDefault = async (payoutId: number) => {
        if (!registrationId) return;
        try {
            await setDefaultPayout(payoutId, registrationId);
            fetchPayouts();
        } catch { }
    };

    const onCompleteAndSubmit = async () => {
        if (!registrationId) return;
        if (payouts.length === 0) {
            Alert.alert('تنبيه', 'الرجاء إضافة حساب دفع واحد على الأقل');
            return;
        }
        setCompleting(true);
        try {
            await completeRegistrationStep5(registrationId);
            await submitRegistration(registrationId);
            await clearRegistrationId();
            router.replace('/login');
        } catch (e: any) {
            Alert.alert('خطأ', e?.message || 'فشل إكمال التسجيل');
            setCompleting(false);
        }
    };

    return (
        <>
            <Stack.Screen options={{ headerShown: false }} />
            <KeyboardAvoidingView
                className="flex-1 bg-white"
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View className="flex-1">
                    {/* Header */}
                    <View className="px-6 pt-12 pb-4 bg-white border-b border-gray-100">
                        <View className="flex-row-reverse justify-between items-center">
                            <TouchableOpacity onPress={() => router.back()}>
                                <Ionicons name="arrow-forward" size={24} color="#000" />
                            </TouchableOpacity>
                            <Text
                                className="text-xl font-bold text-gray-900"
                                style={{ fontFamily: 'Cairo-Bold' }}
                            >
                                طريقة الدفع
                            </Text>
                            <View style={{ width: 24 }} />
                        </View>
                    </View>

                    <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
                        {payouts.length === 0 ? (
                            <View className="justify-center items-center py-12">
                                <View className="justify-center items-center mb-4 w-20 h-20 bg-gray-50 rounded-full">
                                    <Ionicons name="wallet-outline" size={40} color="#9CA3AF" />
                                </View>
                                <Text className="mb-2 text-lg font-bold text-gray-500" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                    لا توجد حسابات دفع
                                </Text>
                                <Text className="mb-8 text-center text-gray-400" style={{ fontFamily: 'Cairo-Regular' }}>
                                    الرجاء إضافة حساب بنكي أو محفظة إلكترونية لاستقبال الدفعات
                                </Text>
                            </View>
                        ) : (
                            <View className="mb-8">
                                <Text className="mb-4 text-right text-gray-600" style={{ fontFamily: 'Cairo-Regular' }}>
                                    حسابات الدفع المضافة
                                </Text>
                                {payouts.map((item: any) => (
                                    <View key={item.id} className={`border rounded-xl p-4 mb-4 ${item.isDefault ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}>
                                        <View className="flex-row-reverse justify-between items-start">
                                            <View className="flex-1 ml-4">
                                                <View className="flex-row-reverse gap-2 items-center mb-2">
                                                    <View className={`w-8 h-8 rounded-full items-center justify-center ${item.isDefault ? 'bg-green-200' : 'bg-gray-100'}`}>
                                                        <Ionicons name={item.type === 1 ? 'business' : item.type === 2 ? 'wallet' : 'cash'} size={16} color={item.isDefault ? '#065f46' : '#6B7280'} />
                                                    </View>
                                                    <Text className="text-base font-bold text-right" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                                        {item.providerName}
                                                    </Text>
                                                </View>

                                                <View className="self-end p-2 rounded-lg bg-white/50">
                                                    <Text className="font-mono text-sm text-right text-gray-800" style={{ fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>
                                                        {item.accountNumber}
                                                    </Text>
                                                </View>

                                                {item.iban && (
                                                    <Text className="mt-1 text-xs text-right text-gray-500" style={{ fontFamily: 'Cairo-Regular' }}>
                                                        {item.iban}
                                                    </Text>
                                                )}
                                            </View>

                                            <View className="gap-2 items-center">
                                                {item.isDefault ? (
                                                    <View className="px-2 py-1 text-center bg-green-600 rounded">
                                                        <Text className="text-xs font-bold text-white" style={{ fontFamily: 'Cairo-Bold' }}>الافتراضي</Text>
                                                    </View>
                                                ) : (
                                                    <TouchableOpacity
                                                        onPress={() => onSetDefault(item.id)}
                                                        className="px-3 py-1 rounded border border-gray-300"
                                                    >
                                                        <Text className="text-xs text-gray-600" style={{ fontFamily: 'Cairo-SemiBold' }}>تعيين</Text>
                                                    </TouchableOpacity>
                                                )}
                                            </View>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}

                        <TouchableOpacity
                            className="justify-center items-center p-6 bg-gray-50 rounded-xl border-2 border-gray-300 border-dashed"
                            onPress={initiateAdd}
                        >
                            <Ionicons name="add-circle" size={32} color="#065f46" />
                            <Text className="mt-2 font-bold text-green-800" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                إضافة حساب جديد
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>

                    {/* Footer */}
                    <View className="p-6 bg-white border-t border-gray-100">
                        <TouchableOpacity
                            className={`py-4 rounded-xl ${completing ? 'bg-gray-400' : 'bg-green-700'}`}
                            onPress={onCompleteAndSubmit}
                            disabled={completing}
                        >
                            {completing ? (
                                <ActivityIndicator size="small" color="#FFF" />
                            ) : (
                                <Text className="text-lg font-bold text-center text-white" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                    إكمال التسجيل
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Add Account Modal */}
                <Modal
                    visible={showAddModal}
                    animationType="slide"
                    presentationStyle="pageSheet"
                    onRequestClose={() => setShowAddModal(false)}
                >
                    <View className="flex-1 bg-white">
                        <View className="flex-row-reverse justify-between items-center px-6 pt-4 pb-4 border-b border-gray-100">
                            <Text className="text-lg font-bold" style={{ fontFamily: 'Cairo-Bold' }}>
                                إضافة حساب دفع
                            </Text>
                            <TouchableOpacity onPress={() => setShowAddModal(false)}>
                                <Ionicons name="close" size={28} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView className="flex-1 p-6">
                            {/* Type Selection */}
                            <Text className="mb-3 font-bold text-right" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                نوع الحساب
                            </Text>
                            <View className="flex-row-reverse gap-3 mb-6">
                                {PAYOUT_TYPES.map((type) => (
                                    <TouchableOpacity
                                        key={type.id}
                                        onPress={() => setSelectedType(type)}
                                        className={`flex-1 p-3 rounded-xl border items-center ${selectedType.id === type.id
                                            ? 'border-green-600 bg-green-50'
                                            : 'border-gray-200 bg-white'
                                            }`}
                                    >
                                        <Ionicons
                                            name={type.icon as any}
                                            size={24}
                                            color={selectedType.id === type.id ? '#065f46' : '#6B7280'}
                                        />
                                        <Text
                                            className={`mt-2 text-xs text-center ${selectedType.id === type.id ? 'text-green-800 font-bold' : 'text-gray-600'
                                                }`}
                                            style={{ fontFamily: 'Cairo-Regular' }}
                                        >
                                            {type.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Fields */}
                            <View className="mb-4">
                                <Text className="mb-2 font-bold text-right" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                    اسم المزود <Text className="text-red-500">*</Text>
                                </Text>
                                <TextInput
                                    placeholder="مثال: بنك الخرطوم، بنكك"
                                    value={providerName}
                                    onChangeText={setProviderName}
                                    className="p-4 text-right bg-white rounded-lg border border-gray-300"
                                    style={{ fontFamily: 'Cairo-Regular' }}
                                />
                            </View>

                            <View className="mb-4">
                                <Text className="mb-2 font-bold text-right" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                    رقم الحساب <Text className="text-red-500">*</Text>
                                </Text>
                                <TextInput
                                    placeholder="أدخل رقم الحساب"
                                    value={accountNumber}
                                    onChangeText={setAccountNumber}
                                    keyboardType="numeric"
                                    className="p-4 text-right bg-white rounded-lg border border-gray-300"
                                    style={{ fontFamily: 'Cairo-Regular' }}
                                />
                            </View>

                            <View className="mb-6">
                                <Text className="mb-2 font-bold text-right" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                    IBAN (اختياري)
                                </Text>
                                <TextInput
                                    placeholder="أدخل رقم IBAN"
                                    value={iban}
                                    onChangeText={setIban}
                                    className="p-4 text-right bg-white rounded-lg border border-gray-300"
                                    style={{ fontFamily: 'Cairo-Regular' }}
                                />
                            </View>

                            {/* Default Toggle */}
                            <TouchableOpacity
                                onPress={() => setIsDefault(!isDefault)}
                                className="flex-row-reverse justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200"
                            >
                                <Text style={{ fontFamily: 'Cairo-Regular' }}>تعيين كحساب افتراضي</Text>
                                <View className={`w-10 h-6 rounded-full ${isDefault ? 'bg-green-600' : 'bg-gray-300'} justify-center px-1`}>
                                    <View className={`w-4 h-4 rounded-full bg-white ${isDefault ? 'self-end' : 'self-start'}`} />
                                </View>
                            </TouchableOpacity>
                        </ScrollView>

                        <View className="p-6 border-t border-gray-100">
                            <TouchableOpacity
                                className={`py-4 rounded-xl flex-row justify-center items-center ${loading ? 'bg-gray-400' : 'bg-green-700'}`}
                                onPress={onAdd}
                                disabled={loading}
                            >
                                {loading && <ActivityIndicator color="white" size="small" className="mr-2" />}
                                <Text className="text-lg font-bold text-white" style={{ fontFamily: 'Cairo-SemiBold' }}>
                                    حفظ وإضافة
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

            </KeyboardAvoidingView>
        </>
    );
}


