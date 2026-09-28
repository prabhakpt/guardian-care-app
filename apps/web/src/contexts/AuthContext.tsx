'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  is_active?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (user: User, token?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Validate session on mount and periodically
    let consecutive401 = 0
    const validateSession = async () => {
      try {
        const userData = localStorage.getItem('user');
        console.log('[AuthContext] validateSession - userData from localStorage:', userData ? 'exists' : 'null');

        if (!userData) {
          console.log('[AuthContext] No user in localStorage, clearing session');
          setUser(null);
          setIsLoading(false);
          return;
        }

        const parsedUser = JSON.parse(userData);
        console.log('[AuthContext] Parsed user from localStorage:', parsedUser);

        // Validate session with backend API
        // Prefer sending Authorization header (JWT) if available
        const token = localStorage.getItem('authToken')
        // Workaround: skip validation for public routes to avoid transient logout
        // when navigating to public pages like /packages. This reduces disruptive
        // validation during client-side route changes while we debug the root cause.
        try {
          const publicPaths = ['/packages', '/services', '/about', '/contact', '/']
          const pathname = typeof window !== 'undefined' ? window.location.pathname : ''
          const isPublic = publicPaths.some((p) => pathname.startsWith(p))
          if (isPublic && token) {
            // Keep cached user so navigation to public pages doesn't clear session.
            try {
              setUser(parsedUser)
            } catch {
              // ignore
            }
            setIsLoading(false)
            return
          }
        } catch (e) {
          // ignore
        }
        const headers: Record<string, string> = { 'Content-Type': 'application/json' }
        let body: any = null
        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        } else {
          // Fallback to sending stored user info (legacy)
          body = JSON.stringify({ userId: parsedUser.id, email: parsedUser.email })
        }

        const response = await fetch('/api/auth/session', {
          method: 'POST',
          headers,
          body,
        });

        console.log('[AuthContext] Session validation response:', response.status);

        if (!response.ok) {
          // Handle authorization failures more leniently to avoid logging users out
          // due to transient issues during client-side navigation.
          const status = response.status
          const text = await response.text().catch(() => '')
          if (status === 403) {
            console.error('Session validation forbidden (403):', text)
            localStorage.removeItem('user')
            localStorage.removeItem('authToken')
            setUser(null)
            setIsLoading(false)
            return
          }

          if (status === 401) {
            // Retry once for transient problems (e.g. race conditions, server warm-up)
            console.warn('Session validation unauthorized (401), retrying once. Body:', text)
            if (consecutive401 === 0) {
              consecutive401 += 1
              // small delay before retry
              await new Promise((res) => setTimeout(res, 800))
              return validateSession()
            }
            // second failure -> clear session
            console.error('Session validation failed after retry (401):', text)
            localStorage.removeItem('user')
            localStorage.removeItem('authToken')
            setUser(null)
            setIsLoading(false)
            consecutive401 = 0
            return
          }

          // Other non-OK statuses: keep cached user to avoid disruptive logout
          console.warn('Session validation returned non-ok status:', status, 'body:', text)
          const cached = localStorage.getItem('user')
          if (cached) {
            try {
              setUser(JSON.parse(cached))
            } catch {
              localStorage.removeItem('user')
              setUser(null)
            }
          }
          setIsLoading(false)
          return
        }

        const data = await response.json();

        console.log('[AuthContext] Session validation success:', data.success, 'user:', data.user);

        if (data.success && data.user) {
          // Always update with fresh validated data from the server
          // The server is the source of truth
          console.log('[AuthContext] Setting user from session validation response');
          setUser(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
        } else {
          // Validation failed (explicit failure) — clear session
          console.log('[AuthContext] Session validation returned success=false, clearing session');
          localStorage.removeItem('user');
          localStorage.removeItem('authToken');
          setUser(null);
        }
      } catch (error) {
        console.error('Session validation error:', error);
        // On network error, use localStorage data but will retry on next check
        const userData = localStorage.getItem('user');
        if (userData) {
          try {
            setUser(JSON.parse(userData));
          } catch {
            localStorage.removeItem('user');
            setUser(null);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    validateSession();

    // Listen for storage changes in other tabs
    // When user logs in with a different account in another tab,
    // this event fires and we update the current tab accordingly
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user' || e.key === null) {
        // User data changed in another tab, re-validate session
        // Add a small delay to let the UI update first
        setTimeout(() => validateSession(), 100);
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Validate session periodically (every 5 minutes)
    // This catches cases where user was deactivated in another tab
    const sessionCheckInterval = setInterval(validateSession, 5 * 60 * 1000);

    return () => {
      clearInterval(sessionCheckInterval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const login = (userData: User, token?: string) => {
    localStorage.setItem('user', JSON.stringify(userData));
    if (token) {
      localStorage.setItem('authToken', token);
    }
    setUser(userData);

    // Also trigger storage event for other tabs
    window.dispatchEvent(new Event('storage'));
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    setUser(null);
    router.push('/login');

    // Also trigger storage event for other tabs
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
