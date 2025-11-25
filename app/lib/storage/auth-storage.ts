const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';
const AUTH_ROLE_NAME_KEY = 'auth_role_name';

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';

export function saveAuthToken(token: string): void {
    if (isBrowser) localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function getAuthToken(): string | null {
    if (!isBrowser) return null;
    return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function clearAuthToken(): void {
    if (isBrowser) localStorage.removeItem(AUTH_TOKEN_KEY);
}

export function saveAuthUser(data: any): void {
    if (isBrowser) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data));
}

export function getAuthUser<T = any>(): T | null {
    if (!isBrowser) return null;
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

export function clearAuthUser(): void {
    if (isBrowser) localStorage.removeItem(AUTH_USER_KEY);
}

export function clearAuth(): void {
    clearAuthToken();
    clearAuthUser();
    clearUserRoleName();
}

export function saveUserRoleName(roleName: string): void {
    if (isBrowser) localStorage.setItem(AUTH_ROLE_NAME_KEY, roleName);
}

export function getUserRoleName(): string | null {
    if (!isBrowser) return null;
    return localStorage.getItem(AUTH_ROLE_NAME_KEY);
}

export function clearUserRoleName(): void {
    if (isBrowser) localStorage.removeItem(AUTH_ROLE_NAME_KEY);
}

