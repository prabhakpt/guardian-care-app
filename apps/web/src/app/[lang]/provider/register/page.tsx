'use client';

import Image from 'next/image';
import ProviderRegistrationForm from '@/components/provider/ProviderRegistrationForm';

export default function ProviderRegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header with Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Image
              src="/logo.png"
              alt="Golden Ages Logo"
              width={80}
              height={80}
              priority
            />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Register Your Service Company
          </h1>
          <p className="text-gray-600 text-lg">
            Join Golden Ages and expand your service reach to seniors
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-lg shadow-xl p-8 md:p-12">
          <ProviderRegistrationForm />
        </div>

        {/* Benefits Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-3xl mb-2">✓</div>
            <h3 className="font-bold text-gray-800 mb-2">Wide Reach</h3>
            <p className="text-gray-600 text-sm">
              Connect with thousands of senior citizens looking for quality services
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-3xl mb-2">✓</div>
            <h3 className="font-bold text-gray-800 mb-2">Easy Management</h3>
            <p className="text-gray-600 text-sm">
              Manage your subscriptions and service requests from one dashboard
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-3xl mb-2">✓</div>
            <h3 className="font-bold text-gray-800 mb-2">Secure Payments</h3>
            <p className="text-gray-600 text-sm">
              Receive payments securely through our trusted payment gateway
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
