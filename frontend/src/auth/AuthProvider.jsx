import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { clearAccessToken, setAccessToken } from '../api/client.js';
import * as defaultAuthApi from '../api/authApi.js';
import { clearStoredSession, loadStoredSession, storeSession } from './authStorage.js';

const AuthContext = createContext(null);

function getInitialSession() {
  const session = loadStoredSession();

  if (session?.accessToken) {
    setAccessToken(session.accessToken);
    return session;
  }

  clearAccessToken();
  return null;
}

export function AuthProvider({ authApi = defaultAuthApi, children }) {
  const [session, setSession] = useState(getInitialSession);

  const applySession = useCallback((nextSession) => {
    setSession(nextSession);
    setAccessToken(nextSession.accessToken);
    storeSession(nextSession);
    return nextSession;
  }, []);

  const register = useCallback(
    async (credentials, registerHandler = authApi.register) => {
      const nextSession = await registerHandler(credentials);
      return applySession(nextSession);
    },
    [applySession, authApi]
  );

  const login = useCallback(
    async (credentials, loginHandler = authApi.login) => {
      const nextSession = await loginHandler(credentials);
      return applySession(nextSession);
    },
    [applySession, authApi]
  );

  const logout = useCallback(() => {
    setSession(null);
    clearAccessToken();
    clearStoredSession();
  }, []);

  const value = useMemo(
    () => ({
      session,
      token: session?.accessToken || null,
      tokenType: session?.tokenType || null,
      user: session?.user || null,
      expiresInSeconds: session?.expiresInSeconds || null,
      isAuthenticated: Boolean(session?.accessToken && session?.user),
      register,
      login,
      logout
    }),
    [login, logout, register, session]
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
