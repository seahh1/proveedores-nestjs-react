import { createContext, useContext, useState, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { logout as logoutRequest } from '../api/auth.api';
import i18n from '../i18n';
import { UserRole, type AuthUser } from '../types/auth';

interface JwtPayload {
  username: string;
  role: UserRole;
}

interface LoginTokens {
  access_token: string;
  refresh_token: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (tokens: LoginTokens) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function userFromToken(token: string): AuthUser {
  const payload = jwtDecode<JwtPayload>(token);
  return { username: payload.username, role: payload.role };
}

function getInitialUser(): AuthUser | null {
  const token = localStorage.getItem('token');
  if (!token) {
    return null;
  }
  return userFromToken(token);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getInitialUser);

  function login(tokens: LoginTokens) {
    localStorage.setItem('token', tokens.access_token);
    localStorage.setItem('refreshToken', tokens.refresh_token);
    setUser(userFromToken(tokens.access_token));
  }

  function logout() {
    logoutRequest().catch(() => undefined);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(i18n.t('common:errors.USE_AUTH_OUTSIDE_PROVIDER'));
  }
  return context;
}
