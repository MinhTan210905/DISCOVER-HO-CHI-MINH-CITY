import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { apiRequest } from '../services/api';
import { setScoreOwner } from '../services/scoreService';

// Chỉ là dấu "máy này từng đăng nhập", để khách vãng lai khỏi phải gọi server.
// Sửa giá trị này không cho thêm quyền gì: quyền nằm ở cookie và database.
const SESSION_HINT_KEY = 'khampha_has_session';
const OLD_TOKEN_KEY = 'khampha_auth_token';

function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return '';
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage write failure in strict privacy contexts.
  }
}

function safeStorageRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage remove failure in strict privacy contexts.
  }
}

/** Role labels are now handled via i18n in components */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(() => Boolean(safeStorageGet(SESSION_HINT_KEY)));

  const clearSession = useCallback(() => {
    safeStorageRemove(SESSION_HINT_KEY);
    setUser(null);
  }, []);

  const logout = useCallback(async () => {
    clearSession();
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Mất mạng thì cookie còn lại sẽ tự hết hạn.
    }
  }, [clearSession]);

  const login = useCallback(async ({ username, password }) => {
    const payload = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { username: username?.trim(), password },
    });

    safeStorageSet(SESSION_HINT_KEY, '1');
    setUser(payload.user);
    return payload.user;
  }, []);

  const authRequest = useCallback(
    async (path, options) => {
      try {
        return await apiRequest(path, options);
      } catch (err) {
        if (err.status === 401) clearSession();
        // Tài khoản vừa bị buộc đổi mật khẩu trong lúc đang dùng
        if (err.code === 'MUST_CHANGE_PASSWORD') setUser((prev) => prev && { ...prev, must_change_password: true });
        throw err;
      }
    },
    [clearSession]
  );

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      const payload = await authRequest('/api/auth/change-password', {
        method: 'POST',
        body: { current_password: currentPassword, new_password: newPassword },
      });
      setUser(payload.user);
      return payload.user;
    },
    [authRequest]
  );

  useEffect(() => {
    safeStorageRemove(OLD_TOKEN_KEY); // dọn token của phiên bản cũ còn nằm trong máy
    if (!safeStorageGet(SESSION_HINT_KEY)) return undefined;

    let cancelled = false;
    apiRequest('/api/auth/me')
      .then((payload) => {
        if (!cancelled) setUser(payload.user);
      })
      .catch((err) => {
        if (!cancelled && err.status === 401) clearSession();
      })
      .finally(() => {
        if (!cancelled) setIsBootstrapping(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  useEffect(() => setScoreOwner(user), [user]);

  const value = useMemo(
    () => ({
      user,
      isBootstrapping,
      isAuthenticated: Boolean(user),
      login,
      logout,
      changePassword,
      authRequest,
    }),
    [authRequest, changePassword, isBootstrapping, login, logout, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
