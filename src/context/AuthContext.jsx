import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerBuyer,
} from '../api/authApi';
import { registerUnauthorizedHandler } from '../api/client';
import {
  clearTokens,
  getAccessToken,
  getActiveSocietyId,
  getRefreshToken,
  setActiveSocietyId,
  setTokens,
} from '../utils/tokenStorage';

const AuthContext = createContext(null);

function pickActiveSocietyId(memberships, preferredId) {
  if (!Array.isArray(memberships) || memberships.length === 0) return null;
  if (preferredId && memberships.some((m) => m.society_id === preferredId)) {
    return preferredId;
  }
  const def = memberships.find((m) => m.is_default);
  return def ? def.society_id : memberships[0].society_id;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [activeSocietyIdState, setActiveSocietyIdState] = useState(() => getActiveSocietyId());
  const [loading, setLoading] = useState(() => Boolean(getAccessToken()));

  const syncDirection = useCallback((lang) => {
    const isRtl = lang === 'ur';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = isRtl ? 'ur' : 'en';
  }, []);

  const clearSession = useCallback(() => {
    clearTokens();
    setUser(null);
    setMemberships([]);
    setActiveSocietyIdState(null);
  }, []);

  const logout = useCallback(async () => {
    const refresh = getRefreshToken();
    try {
      if (refresh) {
        await logoutUser(refresh);
      }
    } catch {
      // Clear local session even if token already expired
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const applyAuthPayload = useCallback(
    (payload) => {
      const nextUser = payload.user || null;
      const nextMemberships = payload.memberships || [];
      const chosenId = pickActiveSocietyId(nextMemberships, getActiveSocietyId());
      setActiveSocietyId(chosenId);
      setActiveSocietyIdState(chosenId);
      setUser(nextUser);
      setMemberships(nextMemberships);
      if (nextUser?.preferred_language) {
        syncDirection(nextUser.preferred_language);
      }
    },
    [syncDirection]
  );

  const refreshProfile = useCallback(async () => {
    const data = await fetchCurrentUser();
    applyAuthPayload(data);
    return data;
  }, [applyAuthPayload]);

  useEffect(() => {
    registerUnauthorizedHandler(clearSession);
  }, [clearSession]);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      setLoading(false);
      return;
    }
    refreshProfile()
      .catch(() => clearSession())
      .finally(() => setLoading(false));
  }, [refreshProfile, clearSession]);

  const login = useCallback(
    async (credentials) => {
      const data = await loginUser(credentials);
      setTokens(data);
      applyAuthPayload(data);
      return data;
    },
    [applyAuthPayload]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerBuyer(payload);
      setTokens(data);
      applyAuthPayload(data);
      return data;
    },
    [applyAuthPayload]
  );

  const switchSociety = useCallback((societyId) => {
    const numericId = Number(societyId);
    setActiveSocietyId(numericId);
    setActiveSocietyIdState(numericId);
  }, []);

  const toggleLanguage = useCallback(() => {
    const nextLang = document.documentElement.dir === 'rtl' ? 'en' : 'ur';
    syncDirection(nextLang);
    return nextLang;
  }, [syncDirection]);

  const activeMembership = useMemo(
    () => memberships.find((m) => m.society_id === activeSocietyIdState) || null,
    [memberships, activeSocietyIdState]
  );

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(user),
      loading,
      user,
      memberships,
      activeSocietyId: activeSocietyIdState,
      activeMembership,
      activeRole: activeMembership?.role || null,
      login,
      register,
      logout,
      refreshProfile,
      switchSociety,
      toggleLanguage,
      syncDirection,
    }),
    [
      user,
      loading,
      memberships,
      activeSocietyIdState,
      activeMembership,
      login,
      register,
      logout,
      refreshProfile,
      switchSociety,
      toggleLanguage,
      syncDirection,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
