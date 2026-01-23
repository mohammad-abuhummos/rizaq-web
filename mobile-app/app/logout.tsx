import { clearAuth } from '@/storage/auth-storage';
import { clearRegistrationData, clearRegistrationId, clearSelectedRole } from '@/storage/registration-storage';
import { router } from 'expo-router';
import * as Updates from 'expo-updates';
import { useEffect } from 'react';
import { Text, View } from 'react-native';

export default function LogoutScreen() {
    useEffect(() => {
        let mounted = true;

        const reloadApp = async () => {
            if (!mounted) return;
            try {
                await Updates.reloadAsync();
            } catch (error) {
                console.warn('Logout: reload via Updates failed, falling back', error);
                try {
                    // Expo Go/dev client fallback
                    const expoGlobal = globalThis as typeof globalThis & { expo?: { reload?: () => void } };
                    if (expoGlobal?.expo?.reload) {
                        expoGlobal.expo.reload();
                        return;
                    }
                } catch { /* noop */ }
                if (mounted) {
                    router.replace('/(tabs)');
                }
            }
        };

        const run = async () => {
            try {
                await clearAuth();
                await clearRegistrationId();
                await clearSelectedRole();
                await clearRegistrationData();
            } catch (error) {
                console.warn('Logout: failed to clear stored auth data', error);
            } finally {
                await reloadApp();
            }
        };

        run();
        return () => {
            mounted = false;
        };
    }, []);

    return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text>Signing out...</Text>
        </View>
    );
}


