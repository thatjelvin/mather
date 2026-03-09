'use client';

import { useUserStore } from '@/lib/store/userStore';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect } from 'react';

export function useAuth() {
  const { user, isLoading, setUser, setLoading, logout: clearUser } = useUserStore();
  const router = useRouter();

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, [setUser, setLoading]);

  useEffect(() => {
    if (!user && isLoading) {
      fetchUser();
    }
  }, [user, isLoading, fetchUser]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    setUser(data.user);
    return data;
  }, [setUser]);

  const signup = useCallback(async (email: string, password: string, name?: string) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Signup failed');
    setUser(data.user);
    return data;
  }, [setUser]);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'DELETE' });
    clearUser();
    router.push('/login');
  }, [clearUser, router]);

  return { user, isLoading, login, signup, logout, fetchUser };
}
