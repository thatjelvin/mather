'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/hooks/useAuth';

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/dashboard" className="text-xl font-bold text-indigo-600">
          MathFlow
        </Link>
        
        {user ? (
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-gray-600 hover:text-indigo-600 transition-colors">
              Dashboard
            </Link>
            <Link href="/topics" className="text-gray-600 hover:text-indigo-600 transition-colors">
              Topics
            </Link>
            <Link href="/analytics" className="text-gray-600 hover:text-indigo-600 transition-colors">
              Analytics
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">{user.name || user.email}</span>
              <button
                onClick={logout}
                className="text-sm text-gray-500 hover:text-red-600 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-gray-600 hover:text-indigo-600 transition-colors">
              Login
            </Link>
            <Link
              href="/signup"
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
