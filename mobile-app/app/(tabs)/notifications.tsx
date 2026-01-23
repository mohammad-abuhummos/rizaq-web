import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Modal, RefreshControl, ScrollView, SectionList, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NotificationAction, resolveNavigationParams } from '@/services/localNotificationService';
import {
    NotificationItem,
    getNotifications,
    markNotificationRead,
} from '@/services/notificationService';

const parseNotificationData = (dataJson?: string) => {
    if (!dataJson) return {};
    try {
        return JSON.parse(dataJson);
    } catch {
        return {};
    }
};

const getActionFromData = (data: any): NotificationAction | undefined => {
    // Assume data might contain the action object or be the action object
    if (data.action) return data.action;
    if (data.type === 'navigate') return data;
    return undefined;
};

const getNotificationIcon = (item: NotificationItem) => {
    const data = parseNotificationData(item.dataJson);
    const action = getActionFromData(data);

    if (action?.type === 'navigate') {
        if (action.route.includes('auction')) {
            return 'hammer-outline';
        }
        if (action.route.includes('tender')) {
            return 'document-text-outline';
        }
        if (action.route.includes('order')) {
            return 'cart-outline';
        }
    }

    if (item.type?.includes('auction')) return 'hammer-outline';
    if (item.type?.includes('tender')) return 'document-text-outline';
    if (item.type?.includes('order')) return 'cart-outline';

    return 'notifications-outline';
};

const getNotificationColor = (item: NotificationItem) => {
    const data = parseNotificationData(item.dataJson);
    const action = getActionFromData(data);

    if (action?.type === 'navigate') {
        if (action.route.includes('auction')) {
            return '#3B82F6';
        }
        if (action.route.includes('tender')) {
            return '#10B981';
        }
        if (action.route.includes('order')) {
            return '#F59E0B';
        }
    }

    if (item.type?.includes('auction')) return '#3B82F6';
    if (item.type?.includes('tender')) return '#10B981';
    if (item.type?.includes('order')) return '#F59E0B';

    return '#6B7280';
};

const formatTimeSince = (iso: string) => {
    const createdAt = new Date(iso);
    const diffMs = Date.now() - createdAt.getTime();

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (diffMs < minute) {
        return 'الآن';
    }

    if (diffMs < hour) {
        const minutes = Math.floor(diffMs / minute);
        if (minutes === 1) {
            return 'منذ دقيقة واحدة';
        }
        if (minutes < 10) {
            return `منذ ${minutes} دقائق`;
        }
        return `منذ ${minutes} دقيقة`;
    }

    if (diffMs < day) {
        const hours = Math.floor(diffMs / hour);
        if (hours === 1) {
            return 'منذ ساعة واحدة';
        }
        if (hours < 10) {
            return `منذ ${hours} ساعات`;
        }
        return `منذ ${hours} ساعة`;
    }

    return createdAt.toLocaleDateString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
    });
};

const groupNotificationsByDate = (notifications: NotificationItem[]) => {
    const groups: { title: string; data: NotificationItem[] }[] = [];
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isSameDay = (d1: Date, d2: Date) =>
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();

    const todayNotifications: NotificationItem[] = [];
    const yesterdayNotifications: NotificationItem[] = [];
    const olderNotifications: NotificationItem[] = [];

    notifications.forEach(item => {
        const date = new Date(item.createdAt);
        if (isSameDay(date, today)) {
            todayNotifications.push(item);
        } else if (isSameDay(date, yesterday)) {
            yesterdayNotifications.push(item);
        } else {
            olderNotifications.push(item);
        }
    });

    if (todayNotifications.length > 0) {
        groups.push({ title: 'اليوم', data: todayNotifications });
    }
    if (yesterdayNotifications.length > 0) {
        groups.push({ title: 'أمس', data: yesterdayNotifications });
    }
    if (olderNotifications.length > 0) {
        const olderGroups: Record<string, NotificationItem[]> = {};
        olderNotifications.forEach(item => {
            const dateStr = new Date(item.createdAt).toLocaleDateString('ar-EG');
            if (!olderGroups[dateStr]) olderGroups[dateStr] = [];
            olderGroups[dateStr].push(item);
        });

        Object.entries(olderGroups).forEach(([date, items]) => {
            groups.push({ title: date, data: items });
        });
    }

    return groups;
};

export default function NotificationsScreen() {
    const insets = useSafeAreaInsets();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);

    const loadNotifications = useCallback(async (pageNum: number, shouldRefresh: boolean = false) => {
        if (shouldRefresh) {
            setRefreshing(true);
        } else if (pageNum === 1) {
            setLoading(true);
        }

        try {
            const response = await getNotifications(pageNum);

            if (shouldRefresh || pageNum === 1) {
                setNotifications(response.notifications);
            } else {
                setNotifications(prev => [...prev, ...response.notifications]);
            }

            setHasMore(response.notifications.length === response.pageSize);
            setPage(pageNum);
        } catch (error) {
            console.error('Failed to load notifications:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadNotifications(1);
        }, [loadNotifications])
    );

    const handleRefresh = useCallback(() => {
        loadNotifications(1, true);
    }, [loadNotifications]);

    const handleLoadMore = useCallback(() => {
        if (!loading && !refreshing && hasMore) {
            loadNotifications(page + 1);
        }
    }, [loading, refreshing, hasMore, page, loadNotifications]);

    const handleNotificationPress = useCallback(async (notification: NotificationItem) => {
        if (!notification.isRead) {
            try {
                await markNotificationRead(notification.notificationId);
                setNotifications(prev =>
                    prev.map(item => (item.notificationId === notification.notificationId ? { ...item, isRead: true } : item))
                );
            } catch (error) {
                console.error('Failed to mark as read', error);
            }
        }

        const data = parseNotificationData(notification.dataJson);
        const { clickAction } = data;

        // 1. Check for 'info' action
        if (clickAction === 'info') {
            setSelectedNotification(notification);
            return;
        }

        // 2. Check for chat link /chat/ID
        if (typeof clickAction === 'string' && clickAction.startsWith('/chat/')) {
            // Assuming format /chat/123
            const parts = clickAction.split('/');
            // The id should be the last part, e.g. ["", "chat", "123"] -> "123"
            const chatId = parts[parts.length - 1];
            if (chatId) {
                router.push(`/chat/${chatId}` as any);
                return;
            }
        }

        // 3. Fallback to standard navigation action
        const action = getActionFromData(data);
        const target = resolveNavigationParams(action);
        if (target) {
            router.push({ pathname: target.route, params: target.params } as any);
        }
    }, []);

    const sections = groupNotificationsByDate(notifications);

    return (
        <View className="flex-1 bg-white">
            {/* Header */}
            <View className="pb-4 px-5 bg-white border-b border-gray-100" style={{ paddingTop: insets.top + 20 }}>
                <Text className="text-2xl font-bold text-center text-gray-900" style={{ fontFamily: 'Cairo-Bold' }}>
                    الاشعارات
                </Text>
            </View>

            {loading && !refreshing && notifications.length === 0 ? (
                <View className="flex-1 items-center justify-center px-8 py-20">
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text
                        className="text-base text-gray-500 text-center mt-4"
                        style={{ fontFamily: 'Cairo-Regular' }}
                    >
                        جاري تحميل الإشعارات...
                    </Text>
                </View>
            ) : notifications.length === 0 ? (
                <View className="flex-1 items-center justify-center px-8 py-20">
                    <View className="mb-6 w-32 h-32 rounded-full bg-gray-50 items-center justify-center">
                        <View className="w-24 h-24 rounded-full bg-gray-100 items-center justify-center">
                            <Ionicons name="notifications-off-outline" size={56} color="#9CA3AF" />
                        </View>
                    </View>
                    <Text className="text-2xl text-gray-900 text-center mb-3" style={{ fontFamily: 'Cairo-Bold' }}>
                        لا توجد إشعارات
                    </Text>
                    <Text className="text-base text-gray-500 text-center leading-6 mb-2" style={{ fontFamily: 'Cairo-Regular' }}>
                        ليس لديك أي إشعارات في الوقت الحالي
                    </Text>
                </View>
            ) : (
                <SectionList
                    sections={sections}
                    keyExtractor={(item) => item.notificationId.toString()}
                    contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    renderSectionHeader={({ section: { title } }) => (
                        <Text className="text-gray-500 text-sm font-bold mb-3 mt-4 text-right" style={{ fontFamily: 'Cairo-Bold' }}>
                            {title}
                        </Text>
                    )}
                    renderItem={({ item }) => {
                        const data = parseNotificationData(item.dataJson);
                        const displayImage = data.image || data.imageUrl;

                        return (
                            <TouchableOpacity
                                onPress={() => handleNotificationPress(item)}
                                className={`mb-3 p-4 rounded-xl border ${item.isRead
                                    ? 'bg-white border-gray-100'
                                    : 'bg-blue-50 border-blue-100'
                                    }`}
                            >
                                <View className="flex-row items-start">
                                    <View
                                        className="w-12 h-12 rounded-full items-center justify-center mr-3"
                                        style={{ backgroundColor: `${getNotificationColor(item)}15` }}
                                    >
                                        <Ionicons
                                            name={getNotificationIcon(item) as any}
                                            size={24}
                                            color={getNotificationColor(item)}
                                        />
                                    </View>

                                    <View className="flex-1">
                                        <View className="flex-row items-center justify-between mb-1">
                                            <Text
                                                className="text-base text-gray-900 flex-1 text-right"
                                                style={{ fontFamily: 'Cairo-Bold' }}
                                            >
                                                {item.title}
                                            </Text>
                                        </View>

                                        <Text
                                            className="text-sm text-gray-600 mb-2 leading-5 text-right"
                                            style={{ fontFamily: 'Cairo-Regular' }}
                                            numberOfLines={2}
                                            ellipsizeMode="tail"
                                        >
                                            {item.message}
                                        </Text>

                                        {displayImage && (
                                            <Image
                                                source={{ uri: displayImage }}
                                                className="w-full h-32 rounded-lg mb-2 bg-gray-100"
                                                resizeMode="cover"
                                            />
                                        )}

                                        <Text
                                            className="text-xs text-gray-400 text-right"
                                            style={{ fontFamily: 'Cairo-Regular' }}
                                        >
                                            {formatTimeSince(item.createdAt)}
                                        </Text>
                                    </View>
                                </View>
                                {!item.isRead && (
                                    <View className="w-2 h-2 rounded-full bg-blue-500 mt-3 absolute top-4 left-4" />
                                )}
                            </TouchableOpacity>
                        );
                    }}
                    ListFooterComponent={() =>
                        hasMore && notifications.length > 0 ? (
                            <View className="py-4">
                                <ActivityIndicator size="small" color="#3B82F6" />
                            </View>
                        ) : null
                    }
                />
            )}

            {/* Info Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={!!selectedNotification}
                onRequestClose={() => setSelectedNotification(null)}
            >
                <View className="flex-1 bg-black/50 justify-center items-center px-4">
                    <TouchableWithoutFeedback onPress={() => setSelectedNotification(null)}>
                        <View className="absolute inset-0" />
                    </TouchableWithoutFeedback>

                    <View className="bg-white w-full max-h-[80%] rounded-2xl overflow-hidden shadow-xl">
                        <View className="p-4 border-b border-gray-100 flex-row justify-between items-center bg-gray-50">
                            <TouchableOpacity
                                onPress={() => setSelectedNotification(null)}
                                className="p-2 bg-gray-200 rounded-full"
                            >
                                <Ionicons name="close" size={20} color="#374151" />
                            </TouchableOpacity>
                            <Text className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Cairo-Bold' }}>
                                تفاصيل الإشعار
                            </Text>
                            <View className="w-9" />
                        </View>

                        <ScrollView className="p-5">
                            {selectedNotification && (() => {
                                const data = parseNotificationData(selectedNotification.dataJson);
                                const modalImage = data.image || data.imageUrl;

                                return (
                                    <View className="items-center">
                                        {modalImage && (
                                            <Image
                                                source={{ uri: modalImage }}
                                                className="w-full h-48 rounded-xl mb-4 bg-gray-100"
                                                resizeMode="contain"
                                            />
                                        )}

                                        <Text className="text-xl text-gray-900 text-center mb-4 leading-8" style={{ fontFamily: 'Cairo-Bold' }}>
                                            {selectedNotification.title}
                                        </Text>

                                        <Text className="text-base text-gray-600 text-center leading-7 mb-6" style={{ fontFamily: 'Cairo-Regular' }}>
                                            {selectedNotification.message}
                                        </Text>

                                        <Text className="text-xs text-gray-400 mb-2" style={{ fontFamily: 'Cairo-Regular' }}>
                                            {formatTimeSince(selectedNotification.createdAt)}
                                        </Text>
                                    </View>
                                );
                            })()}
                        </ScrollView>

                        <View className="p-4 border-t border-gray-100">
                            <TouchableOpacity
                                onPress={() => setSelectedNotification(null)}
                                className="w-full bg-blue-500 py-3 rounded-xl items-center"
                            >
                                <Text className="text-white font-bold" style={{ fontFamily: 'Cairo-Bold' }}>
                                    حسناً
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}
