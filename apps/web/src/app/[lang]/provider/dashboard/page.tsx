'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import ServicePersonForm from '@/components/provider/ServicePersonForm';
import ServicePersonsList from '@/components/provider/ServicePersonsList';

interface ProviderSession {
  id: string;
  email: string;
  company_name: string;
}

export default function ProviderDashboardPage() {
  const router = useRouter();
  const [provider, setProvider] = useState<ProviderSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    // Check if provider is logged in
    const session = localStorage.getItem('provider_session');
    if (!session) {
      router.push('/provider/login');
      return;
    }

    try {
      const providerData = JSON.parse(session);
      setProvider(providerData);
    } catch (error) {
      console.error('Invalid session:', error);
      localStorage.removeItem('provider_session');
      router.push('/provider/login');
    } finally {
      setLoading(false);
    }
  }, [isMounted, router]);

  const handleLogout = () => {
    localStorage.removeItem('provider_session');
    localStorage.removeItem('user_type');
    router.push('/provider/login');
  };

  const handleFormSuccess = () => {
    setShowAddForm(false);
    setRefreshTrigger((prev) => prev + 1);
  };

  if (!isMounted || loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!provider) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Golden Ages Logo"
              width={50}
              height={50}
              className="h-12 w-auto"
            />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Provider Dashboard</h1>
              <p className="text-gray-600 mt-2">Welcome, {provider.company_name}</p>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Service Persons Management Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Service Persons / Helpers
                </h2>
                <p className="text-gray-600 mt-1">
                  Manage your team of service persons and helpers
                </p>
              </div>
              {!showAddForm && (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-md hover:shadow-lg"
                >
                  + Add Service Person
                </button>
              )}
            </div>

            {showAddForm ? (
              <ServicePersonForm
                providerId={provider.id}
                onSuccess={handleFormSuccess}
                onCancel={() => setShowAddForm(false)}
              />
            ) : (
              <ServicePersonsList
                providerId={provider.id}
                refreshTrigger={refreshTrigger}
              />
            )}
          </div>
        </div>

        {/* Account Info and Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Welcome Card */}
          <div className="md:col-span-2 bg-white rounded-lg shadow p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Welcome to Your Dashboard</h2>
            <p className="text-gray-600 mb-4">
              You&apos;re now fully registered with Golden Ages as a service provider. From this dashboard, you can:
            </p>
            <ul className="space-y-2 text-gray-600 mb-6">
              <li className="flex items-start">
                <span className="mr-3 text-green-600 mt-1">✓</span>
                <span>View and manage service subscriptions</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 text-green-600 mt-1">✓</span>
                <span>Track your service requests from users</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 text-green-600 mt-1">✓</span>
                <span>Access earnings and payment information</span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 text-green-600 mt-1">✓</span>
                <span>Update your service offerings and profile</span>
              </li>
            </ul>
            <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
              <strong>Status:</strong> Your account is active. You can now accept service requests and manage your profile.
            </div>
          </div>

          {/* Account Info Card */}
          <div className="bg-white rounded-lg shadow p-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Account Information</h3>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-gray-600">Company Name:</span>
                <p className="font-medium text-gray-900">{provider.company_name}</p>
              </div>
              <div>
                <span className="text-gray-600">Email:</span>
                <p className="font-medium text-gray-900">{provider.email}</p>
              </div>
              <div>
                <span className="text-gray-600">Account Status:</span>
                <p className="font-medium text-green-600 mt-1">Active</p>
              </div>
            </div>
          </div>
        </div>

        {/* Coming Soon Features */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link href="/provider/requests" className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer block">
            <div className="text-3xl text-blue-500 mb-2">📋</div>
            <h4 className="font-bold text-gray-900 mb-2">Service Requests</h4>
            <p className="text-sm text-gray-600">View requests and assign helpers</p>
          </Link>
          <div className="bg-white rounded-lg shadow p-6 opacity-50 pointer-events-none">
            <div className="text-3xl text-gray-400 mb-2">📋</div>
            <h4 className="font-bold text-gray-900 mb-2">Subscriptions</h4>
            <p className="text-sm text-gray-600">Manage active subscriptions (Coming Soon)</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 opacity-50 pointer-events-none">
            <div className="text-3xl text-gray-400 mb-2">💰</div>
            <h4 className="font-bold text-gray-900 mb-2">Earnings</h4>
            <p className="text-sm text-gray-600">Track your payments (Coming Soon)</p>
          </div>
          <Link href="/provider/dashboard/settings" className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer block">
            <div className="text-3xl text-gray-400 mb-2">⚙️</div>
            <h4 className="font-bold text-gray-900 mb-2">Account Settings</h4>
            <p className="text-sm text-gray-600">Manage your profile</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
