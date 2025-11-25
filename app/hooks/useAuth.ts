import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { getAuthToken, getAuthUser, clearAuth } from '~/lib/storage/auth-storage';
import { login as loginService } from '~/lib/services/auth';

interface AuthUser {
  userId?: number | string;
  id?: number | string;
  fullName?: string;
  email?: string;
  phone?: string;
  [key: string]: any;
}

// Synchronous initial auth check for fast page loads
function getInitialAuthState() {
  const token = getAuthToken();
  const authUser = getAuthUser<AuthUser>();
  return {
    isAuthenticated: !!(token && authUser),
    user: authUser,
  };
}

export function useAuth() {
  // Initialize with synchronous check - no loading state needed for initial render
  const initialState = getInitialAuthState();
  const [isAuthenticated, setIsAuthenticated] = useState(initialState.isAuthenticated);
  const [user, setUser] = useState<AuthUser | null>(initialState.user);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const checkAuth = useCallback(() => {
    const token = getAuthToken();
    const authUser = getAuthUser<AuthUser>();
    
    if (token && authUser) {
      setIsAuthenticated(true);
      setUser(authUser);
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // Listen for storage changes (e.g., login/logout from another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_token' || e.key === 'auth_user') {
        checkAuth();
      }
    };

    // Listen for custom auth events (same tab)
    const handleAuthChange = () => {
      checkAuth();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('auth-change', handleAuthChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('auth-change', handleAuthChange);
    };
  }, [checkAuth]);

  const login = useCallback(async (emailOrPhone: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await loginService({ emailOrPhone, password });
      // Refresh auth state after login (synchronous)
      checkAuth();
      // Dispatch event to notify other components
      window.dispatchEvent(new Event('auth-change'));
      
      return response;
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      setIsLoading(false);
      throw error;
    }
  }, [checkAuth]);

  const logout = useCallback(() => {
    clearAuth();
    setIsAuthenticated(false);
    setUser(null);
    // Dispatch event to notify other components
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  }, [navigate]);

  return {
    isAuthenticated,
    user,
    isLoading,
    login,
    logout,
  };
}

