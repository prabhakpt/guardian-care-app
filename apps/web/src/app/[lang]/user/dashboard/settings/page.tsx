'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { AddressManager } from '@/components/account/AddressManager';
import { LocationPicker } from '@/components/account/LocationPicker';

interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isPrimary: boolean;
  latitude?: number;
  longitude?: number;
}

interface LocationPoint {
  latitude: number;
  longitude: number;
  address?: string;
}

interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone: string;
  address?: string;
  avatar_url?: string;
  preferences?: {
    addresses?: Address[];
    locationPoint?: LocationPoint;
  };
}

export default function AccountSettingsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  // Form states
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Form fields
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    phone: '',
    address: '',
  });

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [location, setLocation] = useState<LocationPoint | undefined>();

  // Fetch user profile on mount
  const fetchUserProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/user/profile?userId=${user?.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }

      const data = await response.json();

      if (data.success && data.user) {
        setFormData({
          email: data.user.email || '',
          name: data.user.name || '',
          phone: data.user.phone || '',
          address: data.user.address || '',
        });

        // Parse preferences
        if (data.user.preferences) {
          const preferences = data.user.preferences;
          if (preferences.addresses) {
            setAddresses(preferences.addresses);
          }
          if (preferences.locationPoint) {
            setLocation(preferences.locationPoint);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessage({
        type: 'error',
        text: 'Failed to load profile. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push('/login');
      return;
    }

    fetchUserProfile();
  }, [user, authLoading, router, fetchUserProfile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressesChange = (newAddresses: Address[]) => {
    setAddresses(newAddresses);
  };

  const handleLocationChange = (newLocation: LocationPoint) => {
    setLocation(newLocation);
  };

  const handleSaveProfile = async () => {
    // Validate required fields
    if (!formData.email || !formData.name) {
      setMessage({
        type: 'error',
        text: 'Email and name are required',
      });
      return;
    }

    try {
      setIsSaving(true);
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user?.id,
          email: formData.email,
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          addresses: addresses,
          locationPoint: location,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save profile');
      }

      const data = await response.json();

      if (data.success) {
        setMessage({
          type: 'success',
          text: 'Profile updated successfully!',
        });

        // Clear message after 3 seconds
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to save profile',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <Image
            src="/golden-ages-high-resolution-logo.png"
            alt="Golden Ages Logo"
            width={60}
            height={60}
            className="h-14 w-auto"
          />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>
            <p className="text-gray-600 mt-2">Manage your profile and location information</p>
          </div>
        </div>

        {/* Message Display */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
              }`}
          >
            {message.text}
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-8">
          {/* Profile Information Section */}
          <section className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Information</h2>

            <div className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 123-4567"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Primary Address */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                  Primary Address
                </label>
                <input
                  id="address"
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="123 Main Street, City, State"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  You can add multiple addresses and locations below
                </p>
              </div>
            </div>
          </section>

          {/* Multiple Addresses Section */}
          <section className="bg-white rounded-lg shadow p-6">
            <AddressManager addresses={addresses} onAddressesChange={handleAddressesChange} />
          </section>

          {/* Location Picker Section */}
          <section className="bg-white rounded-lg shadow p-6">
            <LocationPicker
              location={location}
              onLocationChange={handleLocationChange}
              address={formData.address}
            />
          </section>

          {/* Save Button */}
          <div className="flex gap-4">
            <button
              onClick={handleSaveProfile}
              disabled={isSaving}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              onClick={() => router.push('/user/dashboard')}
              className="px-6 py-3 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors font-medium"
            >
              Back to Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
