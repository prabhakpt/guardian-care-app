'use client';

import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AdminUsersTable } from '@/components/admin/AdminUsersTable';
import { AdminProvidersTable } from '@/components/admin/AdminProvidersTable';

interface UserStats {
  total: number;
  active: number;
  pending: number;
  rejected: number;
}

export default function AdminManagementPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'users' | 'providers'>('users');
  const [stats, setStats] = useState<UserStats>({
    total: 0,
    active: 0,
    pending: 0,
    rejected: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  const handleLogout = () => {
    logout();
  };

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
      // Refresh stats every 10 seconds
      const interval = setInterval(fetchStats, 10000);
      return () => clearInterval(interval);
    }
  }, [isMounted, user]);

  useEffect(() => {
    if (!isMounted || isLoading) return;

    // Check if user is logged in
    if (!user) {
      router.push('/login');
      return;
    }

    // Check if user is an admin
    if (user.role !== 'admin') {
      router.push('/');
      return;
    }
  }, [user, isLoading, router, isMounted]);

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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Navigation */}
        <div className="mb-8 flex justify-between items-start">
          <div className="flex items-center gap-3">
            <Image 
              src="/golden-ages-high-resolution-logo.png" 
              alt="Golden Ages Logo"
              width={50}
              height={50}
              className="h-12 w-auto"
            />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Management</h1>
              <p className="text-gray-600 mt-2">Manage and review user registrations</p>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/admin')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              ← Admin Dashboard
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-600 text-sm font-medium">Total Users</div>
            <div className="text-2xl font-bold text-gray-900 mt-2">
              {statsLoading ? '--' : stats.total}
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-600 text-sm font-medium">Active Users</div>
            <div className="text-2xl font-bold text-green-600 mt-2">
              {statsLoading ? '--' : stats.active}
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-600 text-sm font-medium">Pending Review</div>
            <div className="text-2xl font-bold text-yellow-600 mt-2">
              {statsLoading ? '--' : stats.pending}
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-gray-600 text-sm font-medium">Rejected</div>
            <div className="text-2xl font-bold text-red-600 mt-2">
              {statsLoading ? '--' : stats.rejected}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8 border-b border-gray-200">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('users')}
              className={`py-4 px-2 font-medium border-b-2 transition-colors ${
                activeTab === 'users'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              User Management
            </button>
            <button
              onClick={() => setActiveTab('providers')}
              className={`py-4 px-2 font-medium border-b-2 transition-colors ${
                activeTab === 'providers'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Service Provider Management
            </button>
          </div>
        </div>

        {/* Content Based on Active Tab */}
        {activeTab === 'users' && <AdminUsersTable />}
        {activeTab === 'providers' && <AdminProvidersTable />}
      </div>
    </div>
  );
}
