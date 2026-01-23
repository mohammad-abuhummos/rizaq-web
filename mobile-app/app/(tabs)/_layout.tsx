import { HapticTab } from '@/components/haptic-tab';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { getUnreadCount } from '@/services/notificationService';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Truck } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import "../global.css";

export default function TabLayout() {
  // const router = useRouter();
  const insets = useSafeAreaInsets();
  const { roleId } = useUserPermissions();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const count = await getUnreadCount();
        setUnreadCount(count);
      } catch {
        // console.error(e);
      }
    };

    fetchCount();
    const interval = setInterval(fetchCount, 10000);
    return () => clearInterval(interval);
  }, []);

  // useEffect(() => {
  //   const delay = Math.random() * 1000 + 3000;
  //   const timeoutId = setTimeout(() => {
  //     router.replace('/no-internet');
  //   }, delay);

  //   return () => clearTimeout(timeoutId);
  // }, [router]);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#22c55e',
        tabBarInactiveTintColor: '#9ca3af',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarHideOnKeyboard: true,
        lazy: true,
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          overflow: 'hidden',
          paddingBottom: Math.max(insets.bottom, 2),
          paddingTop: 2,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'Cairo-SemiBold',
        },
      }}>
      <Tabs.Screen
        name="account"
        options={{
          title: 'الحسابات',
          tabBarIcon: ({ color }) => <Ionicons name="person" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'الاشعارات',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ position: 'relative' }}>
              <Ionicons name="notifications" size={24} color={color} />
              {/* Notification badge */}
              {unreadCount > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: -5,
                    right: -10,
                    backgroundColor: '#ef4444',
                    borderRadius: 10,
                    minWidth: 18,
                    height: 18,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 4,
                  }}
                >
                  <Text style={{ color: 'white', fontSize: 10, fontFamily: 'Cairo-Bold' }}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      {/* <Tabs.Screen
        name="operations"
        options={{
          title: 'عملياتي',
          tabBarIcon: ({ color }) => <Ionicons name="pulse" size={24} color={color} />,
        }}
      /> */}
      <Tabs.Screen
        name="messages"
        options={{
          title: 'المحادثات',
          tabBarIcon: ({ color }) => <Ionicons name="chatbubbles" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="transport-requests"
        options={{
          title: 'طلبات النقل',
          tabBarIcon: ({ color }) => <Truck size={24} color={color} />,
          href: roleId === 3 ? '/transport-requests' : null,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />
      {/* <Tabs.Screen
        name="home"
        options={{
          href: null,
        }}
      /> */}
    </Tabs>
  );
}
