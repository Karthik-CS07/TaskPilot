import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  extractApiError,
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from '../services/authService';

const AuthContext = createContext(null);

/**
 * Provides authentication state, actions, and global auth notifications via HTTP-only cookie sessions.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const timerRef = useRef(null);

  const dismissNotification = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setNotification(null);
  }, []);

  const showNotification = useCallback(
    (type, message) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setNotification({ type, message });
      timerRef.current = setTimeout(() => {
        setNotification(null);
        timerRef.current = null;
      }, 4500);
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    const initializeSession = async () => {
      try {
        const data = await fetchCurrentUser();
        if (active) {
          setUser(data.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    initializeSession();

    return () => {
      active = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const register = useCallback(
    async (credentials) => {
      try {
        const data = await registerUser(credentials);
        setUser(data.user);
        showNotification('success', data.message || 'Account registered successfully.');
        return data.user;
      } catch (error) {
        throw new Error(extractApiError(error, 'Registration failed.'));
      }
    },
    [showNotification]
  );

  const login = useCallback(
    async (credentials) => {
      try {
        const data = await loginUser(credentials);
        setUser(data.user);
        showNotification('success', data.message || 'Logged in successfully.');
        return data.user;
      } catch (error) {
        throw new Error(extractApiError(error, 'Login failed.'));
      }
    },
    [showNotification]
  );

  const logout = useCallback(async () => {
    try {
      const data = await logoutUser();
      setUser(null);
      showNotification('success', data.message || 'Logged out successfully.');
    } catch (error) {
      showNotification('error', extractApiError(error, 'Logout failed.'));
      throw error;
    }
  }, [showNotification]);

  const updateProfile = useCallback(
    async (updates) => {
      try {
        const data = await updateUserProfile(updates);
        setUser(data.user);
        showNotification('success', data.message || 'Profile updated successfully.');
        return data.user;
      } catch (error) {
        throw new Error(extractApiError(error, 'Profile update failed.'));
      }
    },
    [showNotification]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      notification,
      showNotification,
      dismissNotification,
      register,
      login,
      logout,
      updateProfile,
      refreshUser,
    }),
    [
      user,
      isLoading,
      notification,
      showNotification,
      dismissNotification,
      register,
      login,
      logout,
      updateProfile,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
