import { getAuthUser } from '@/storage/auth-storage';
import { http } from '@/utils/http';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { getSavedFCMToken } from './fcmService';

export interface NotificationItem {
    notificationId: number;
    userId: number;
    title: string;
    message: string;
    type: string;
    category: string;
    isRead: boolean;
    createdAt: string; // ISO string
    dataJson: string; // JSON string
}

export interface NotificationsData {
    notifications: NotificationItem[];
    unreadCount: number;
    page: number;
    pageSize: number;
}

export interface UnreadCountData {
    count: number;
}

interface RegisterDeviceTokenPayload {
    token: string;
    deviceType?: string;
    deviceId?: string;
    deviceName?: string;
    appVersion?: string;
    platform?: string;
}

/**
 * Register the current device for push notifications (FCM token -> backend)
 */
export async function registerDevice(userIdFromCaller?: number | string): Promise<void> {
    const fcmToken = await getSavedFCMToken();
    if (!fcmToken) {
        console.log('Notifications: No FCM token available, skipping device registration');
        return;
    }

    let userId = userIdFromCaller;
    if (!userId) {
        const authUser = await getAuthUser<{ userId?: number | string; id?: number | string }>();
        userId = authUser?.userId ?? authUser?.id;
    }

    if (!userId) {
        console.warn('Notifications: Unable to register device - missing userId');
        return;
    }

    let deviceType: string | undefined;
    try {
        const resolvedType =
            typeof Device.getDeviceTypeAsync === 'function'
                ? await Device.getDeviceTypeAsync()
                : Device.deviceType;
        if (typeof resolvedType === 'number' && Device.DeviceType) {
            deviceType = Device.DeviceType[resolvedType];
        } else if (typeof resolvedType === 'string') {
            deviceType = resolvedType;
        }
    } catch (error) {
        console.warn('Notifications: Failed to resolve device type', error);
    }

    const payload: RegisterDeviceTokenPayload = {
        token: fcmToken,
        deviceType,
        deviceId: Device.osInternalBuildId ?? Device.osBuildId ?? undefined,
        deviceName: Device.deviceName ?? Device.modelName ?? undefined,
        appVersion:
            Constants.expoConfig?.version ??
            // @ts-expect-error manifest can be defined in dev builds
            Constants.manifest?.version ??
            // @ts-expect-error manifest2 can also hold version
            Constants.manifest2?.version ??
            Constants.nativeAppVersion ??
            undefined,
        platform: Platform.OS,
    };

    const query = `userId=${encodeURIComponent(String(userId))}`;
    await http.post(`/api/notifications/devices/register?${query}`, payload);
    console.log('Notifications: Device registration request sent');
}

/**
 * Get notifications with pagination
 */
export async function getNotifications(page: number = 1, pageSize: number = 20) {
    const user = await getAuthUser();
    const userId = user?.userId || user?.id;

    if (!userId) {
        throw new Error('User ID not found');
    }

    const res = await http.get<NotificationsData>(
        `/api/notifications?userId=${userId}&page=${page}&pageSize=${pageSize}`
    );
    
    // Handle the wrapper structure { success: true, data: { ... }, message: ... }
    const data = (res as any).data?.data || (res as any).data;
    return data as NotificationsData;
}

/**
 * Mark a notification as read
 */
export async function markNotificationRead(notificationId: number) {
    const res = await http.post(
        `/api/notifications/${notificationId}/read`,
        {}
    );
    return (res as any).data;
}

/**
 * Get unread notifications count
 */
export async function getUnreadCount() {
    const user = await getAuthUser();
    const userId = user?.userId || user?.id;

    if (!userId) {
        return 0;
    }

    const res = await http.get<UnreadCountData>(
        `/api/notifications/unread/count?userId=${userId}`
    );
    
    const data = (res as any).data?.data || (res as any).data;
    return (data as UnreadCountData)?.count || 0;
}
