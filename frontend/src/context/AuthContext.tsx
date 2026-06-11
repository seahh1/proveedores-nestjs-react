import { createContext, useContext, useState, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import i18n from '../i18n';
import { UserRole, type AuthUser } from '../types/auth';

interface JwtPayload {
  username: string;
  role: UserRole;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (token: string) => void;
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

  function login(token: string) {
    localStorage.setItem('token', token);
    setUser(userFromToken(token));
  }

  function logout() {
    localStorage.removeItem('token');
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
