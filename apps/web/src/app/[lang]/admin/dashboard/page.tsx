'use client';

import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface UserStats {
  total: number;
  active: number;
  pending: number;
  rejected: number;
}

export default function AdminDashboardPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [countdownTime, setCountdownTime] = useState(2 * 60 * 60); // 2 hours in seconds
  const [stats, setStats] = useState<UserStats>({
    total: 0,
    active: 0,
    pending: 0,
    rejected: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Fetch user statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        const response = await fetch('/api/admin/users/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Failed to fetch user stats:', error);
      } finally {
        setStatsLoading(false);
      }
    };

    if (isMounted && user?.role === 'admin') {
      fetchStats();
    }
  }, [isMounted, user]);

  useEffect(() => {
    console.log('[AdminPage] Auth check - isMounted:', isMounted, 'isLoading:', isLoading, 'user:', user);

    if (!isMounted || isLoading) {
      console.log('[AdminPage] Waiting for mount/load to complete');
      return;
    }

    // Check if user is logged in
    if (!user) {
      console.log('[AdminPage] No user found, redirecting to login');
      router.push('/login');
      return;
    }

    console.log('[AdminPage] User role:', user.role, 'is_active:', user.is_active);

    // Check if user is an admin
    if (user.role !== 'admin') {
      console.log('[AdminPage] User is not admin, redirecting to account');
      router.push('/user/dashboard');
      return;
    }

    // Check if admin is approved
    if (user.is_active === false) {
      // Admin is pending approval
      console.log('[AdminPage] Admin is inactive, redirecting to admin-pending');
      router.push('/admin-pending');
      return;
    }

    console.log('[AdminPage] Auth check passed, rendering admin dashboard');
  }, [user, isLoading, router, isMounted]);

  // Countdown timer
  useEffect(() => {
    if (!isMounted) return;

    const timer = setInterval(() => {
      setCountdownTime((prev) => {
        if (prev <= 0) {
          logout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isMounted, logout]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isMounted || isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-purple-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Image
              src="/golden-ages-high-resolution-logo.png"
              alt="Golden Ages Logo"
              width={50}
              height={50}
              className="h-12 w-auto"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 text-sm">Welcome, {user.name}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Session Timer Notification */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-lg mb-8">
          <div className="flex items-center">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-purple-900">Admin Session Active</h3>
              <p className="text-purple-700 text-sm mt-1">
                Your session will expire in <span className="font-bold">{formatTime(countdownTime)}</span>
              </p>
            </div>
            <div className="text-3xl font-bold text-purple-600">{formatTime(countdownTime)}</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 10a3 3 0 11-6 0 3 3 0 016 0zM12 14a8 8 0 00-8 8v2h16v-2a8 8 0 00-8-8z" />
                  </svg>
                </div>
              </div>
              <div className="ml-5">
                <dt className="text-sm font-medium text-gray-500">Total Users</dt>
                <dd className="text-lg font-bold text-gray-900">{statsLoading ? '--' : stats.total}</dd>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-green-500 text-white">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-5">
                <dt className="text-sm font-medium text-gray-500">Pending Review</dt>
                <dd className="text-lg font-bold text-gray-900">{statsLoading ? '--' : stats.pending}</dd>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-purple-500 text-white">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <div className="ml-5">
                <dt className="text-sm font-medium text-gray-500">Active Sessions</dt>
                <dd className="text-lg font-bold text-gray-900">1</dd>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* User Management */}
          <Link href="/admin/management">
            <div className="bg-white rounded-lg shadow-md p-8 hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-blue-500">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-100 text-blue-600">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 10H9m6 0a6 6 0 11-12 0 6 6 0 0112 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">User Management</h3>
                  <p className="text-gray-600 text-sm mt-1">
                    Review and approve/reject user and admin registrations
                  </p>
                  <div className="mt-3 text-blue-600 font-medium text-sm hover:text-blue-700">
                    Go to Management →
                  </div>
                </div>
              </div>
            </div>
          </Link>

          {/* Services */}
          {/* Services */}
          <Link href="/admin/services">
            <div className="bg-white rounded-lg shadow-md p-8 hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-green-500">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-green-100 text-green-600">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">Services Management</h3>
                  <p className="text-gray-600 text-sm mt-1">
                    Manage services and assign helpers to requests
                  </p>
                  <div className="mt-3 text-green-600 font-medium text-sm hover:text-green-700">
                    Go to Services →
                  </div>
                </div>
              </div>
            </div>
          </Link>

          {/* Contacts Management */}
          <Link href="/admin/contacts">
            <div className="bg-white rounded-lg shadow-md p-8 hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-orange-500">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-orange-100 text-orange-600">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">Contact Management</h3>
                  <p className="text-gray-600 text-sm mt-1">
                    View and manage customer contact form submissions
                  </p>
                  <div className="mt-3 text-orange-600 font-medium text-sm hover:text-orange-700">
                    Go to Contacts →
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Admin Info Card */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Account Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <p className="text-gray-900 mt-1">{user.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="text-gray-900 mt-1">{user.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <p className="text-gray-900 mt-1">{user.phone || 'Not provided'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <p className="text-gray-900 mt-1 capitalize">{user.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
