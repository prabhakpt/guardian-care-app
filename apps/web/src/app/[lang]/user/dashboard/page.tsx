'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/layout/Header';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: string;
  is_active?: boolean;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [showNotification, setShowNotification] = useState(true);
  const [timeoutRemaining, setTimeoutRemaining] = useState(7200); // 2 hours in seconds
  const [mounted, setMounted] = useState(false);

  // Set mounted flag for client-side rendering
  useEffect(() => {
    setMounted(true);
  }, []);

  // Countdown timer for notification
  useEffect(() => {
    if (timeoutRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeoutRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeoutRemaining]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (mounted && !isLoading && !user) {
      router.push('/user/login');
    }
  }, [user, isLoading, router, mounted]);

  const handleLogout = () => {
    logout();
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  // Show loading state
  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-slate-600">Loading your account...</p>
        </div>
      </div>
    );
  }

  // Show nothing while redirecting to login
  if (!user) {
    return null;
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
        {/* Notification Banner */}
        {showNotification && user.is_active === false && (
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg shadow-md relative">
              <button
                onClick={() => setShowNotification(false)}
                className="absolute top-4 right-4 text-blue-400 hover:text-blue-600 text-2xl"
                aria-label="Close notification"
              >
                ×
              </button>

              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <svg
                    className="h-6 w-6 text-blue-500 animate-pulse"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zm-11-1a1 1 0 11-2 0 1 1 0 012 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">
                    ✓ Review in Progress
                  </h3>
                  <p className="text-blue-800 mb-3">
                    Your account review is in progress. We will keep you updated. If you can&apos;t view the &quot;My Account&quot; grid by{' '}
                    <span className="font-bold">{formatTime(timeoutRemaining)}</span>, please call us on{' '}
                    <a href="tel:+020 78798798" className="font-bold text-blue-600 hover:text-blue-700">
                      +020 78798798
                    </a>
                    . Thank you for your patience!
                  </p>
                  <div className="mt-2">
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
                        style={{
                          width: `${(timeoutRemaining / 7200) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Account Header */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Image
                  src="/golden-ages-high-resolution-logo.png"
                  alt="Golden Ages Logo"
                  width={60}
                  height={60}
                  className="h-14 w-auto"
                />
                <div>
                  <h1 className="text-4xl font-bold text-slate-900">Welcome, {user.name}!</h1>
                  <p className="text-slate-600 mt-2">Manage your Golden Ages account</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/user/account/settings"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Account Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Email */}
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 font-medium mb-1">Email Address</p>
                  <p className="text-lg text-slate-900 font-semibold">{user.email}</p>
                </div>

                {/* Phone */}
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 font-medium mb-1">Phone Number</p>
                  <p className="text-lg text-slate-900 font-semibold">
                    {user.phone || 'Not provided'}
                  </p>
                </div>

                {/* Name */}
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 font-medium mb-1">Full Name</p>
                  <p className="text-lg text-slate-900 font-semibold">{user.name}</p>
                </div>

                {/* Role */}
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 font-medium mb-1">Account Type</p>
                  <div className="flex items-center gap-2">
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold capitalize">
                      {user.role}
                    </span>
                  </div>
                </div>

                {/* User ID */}
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 font-medium mb-1">User ID</p>
                  <p className="text-lg text-slate-900 font-mono text-sm break-all">{user.id}</p>
                </div>
              </div>
            </div>
          </div>

          {/* My Account Grid - Status Cards */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">My Account Dashboard</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Subscriptions */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-blue-900">Subscriptions</h3>
                  <div className="text-3xl">📋</div>
                </div>
                <p className="text-blue-700 mb-4">Manage your active subscriptions or choose a plan</p>
                <Link href="/packages" className="w-full inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors text-center">
                  Choose a Plan
                </Link>
              </div>

              {/* Services */}
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg border border-purple-200 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-purple-900">Services</h3>
                  <div className="text-3xl">🏥</div>
                </div>
                <p className="text-purple-700 mb-4">Browse and book available services</p>
                <Link href="/user/dashboard/services" className="w-full inline-block px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors text-center">
                  View Services
                </Link>
              </div>

              {/* Payments */}
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-green-900">Payments</h3>
                  <div className="text-3xl">💳</div>
                </div>
                <p className="text-green-700 mb-4">View and manage your payments</p>
                <button className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors">
                  Payment History
                </button>
              </div>

              {/* Settings */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg border border-orange-200 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-orange-900">Settings</h3>
                  <div className="text-3xl">⚙️</div>
                </div>
                <p className="text-orange-700 mb-4">Update your account settings</p>
                <button className="w-full px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition-colors">
                  Account Settings
                </button>
              </div>

              {/* Support */}
              <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg border border-red-200 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-red-900">Support</h3>
                  <div className="text-3xl">📞</div>
                </div>
                <p className="text-red-700 mb-4">Contact our support team</p>
                <a
                  href="tel:+020 78798798"
                  className="w-full block px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors text-center"
                >
                  Call Support
                </a>
              </div>

              {/* Help Center */}
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-6 rounded-lg border border-indigo-200 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-indigo-900">Help Center</h3>
                  <div className="text-3xl">❓</div>
                </div>
                <p className="text-indigo-700 mb-4">Browse FAQs and documentation</p>
                <button className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors">
                  Visit Help Center
                </button>
              </div>
            </div>
          </div>

          {/* Quick Contact Section */}
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 text-white">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="text-2xl font-bold mb-2">Need Assistance?</h3>
                <p className="text-blue-100">
                  Our support team is available to help you 24/7
                </p>
              </div>
              <a
                href="tel:+020 78798798"
                className="px-8 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
              >
                📞 +020 78798798
              </a>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
