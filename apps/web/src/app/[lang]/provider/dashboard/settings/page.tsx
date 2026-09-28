'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

interface ProviderSession {
    id: string;
    email: string;
    company_name: string;
}

interface ProviderProfile {
    id: string;
    company_name: string;
    email: string;
    phone: string | null;
    address: string | null;
    description: string | null;
    is_verified: boolean;
    service_types: string[];
    service_ids: string[];
}

interface Service {
    id: string;
    title: string;
}

export default function ProviderSettingsPage() {
    const router = useRouter();
    const [provider, setProvider] = useState<ProviderProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isMounted, setIsMounted] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        company_name: '',
        phone: '',
        address: '',
        description: '',
        service_types: [] as string[],
    });

    const [availableServices, setAvailableServices] = useState<Service[]>([]);

    useEffect(() => {
        setIsMounted(true);
        fetchServices();
    }, []);

    useEffect(() => {
        if (!isMounted) return;

        // Check session
        const sessionStr = localStorage.getItem('provider_session');
        if (!sessionStr) {
            router.push('/provider/login');
            return;
        }

        try {
            const session = JSON.parse(sessionStr);
            fetchProviderProfile(session.id);
        } catch (e) {
            localStorage.removeItem('provider_session');
            router.push('/provider/login');
        }
    }, [isMounted, router]);

    const fetchServices = async () => {
        try {
            const res = await fetch('/api/services');
            const data = await res.json();
            if (data.success) {
                setAvailableServices(data.data);
            }
        } catch (err) {
            console.error('Failed to fetch services', err);
        }
    };

    const fetchProviderProfile = async (providerId: string) => {
        try {
            setLoading(true);
            const res = await fetch(`/api/provider/profile?id=${providerId}`);
            const data = await res.json();

            if (data.success) {
                setProvider(data.data);
                setFormData({
                    company_name: data.data.company_name || '',
                    phone: data.data.phone || '',
                    address: data.data.address || '',
                    description: data.data.description || '',
                    service_types: data.data.service_ids || [],
                });
            } else {
                setError(data.message || 'Failed to load profile');
            }
        } catch (err) {
            setError('Failed to load profile');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddService = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const serviceId = e.target.value;
        if (serviceId && !formData.service_types.includes(serviceId)) {
            setFormData(prev => ({
                ...prev,
                service_types: [...prev.service_types, serviceId]
            }));
        }
    };

    const handleRemoveService = (serviceId: string) => {
        setFormData(prev => ({
            ...prev,
            service_types: prev.service_types.filter(id => id !== serviceId)
        }));
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!provider) return;

        setError('');
        setSuccess('');
        setSaving(true);

        try {
            const res = await fetch('/api/provider/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: provider.id,
                    ...formData,
                }),
            });

            const data = await res.json();

            if (data.success) {
                setSuccess('Profile updated successfully');
                setProvider({ ...provider, ...formData });

                // Update local storage session if company name changed
                const sessionStr = localStorage.getItem('provider_session');
                if (sessionStr) {
                    const session = JSON.parse(sessionStr);
                    if (session.company_name !== formData.company_name) {
                        session.company_name = formData.company_name;
                        localStorage.setItem('provider_session', JSON.stringify(session));
                    }
                }
            } else {
                setError(data.message || 'Failed to update profile');
            }
        } catch (err) {
            setError('Failed to update profile');
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    if (!isMounted || loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="text-gray-500">Loading profile...</div>
            </div>
        );
    }

    if (!provider) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="text-red-500">Error loading profile data</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-12">
            {/* Header */}
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Link href="/provider/dashboard">
                            <Image
                                src="/logo.png"
                                alt="Golden Ages Logo"
                                width={40}
                                height={40}
                                className="h-10 w-auto"
                            />
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">Provider Settings</h1>
                    </div>
                    <Link
                        href="/provider/dashboard"
                        className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                        ← Back to Dashboard
                    </Link>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-lg font-medium text-gray-900">Profile Information</h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Update your company details and public profile information.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm">
                                {success}
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-6">
                            {/* Company Name */}
                            <div>
                                <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                                    Company Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="company_name"
                                    id="company_name"
                                    required
                                    value={formData.company_name}
                                    onChange={handleChange}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>

                            {/* Email (Read Only) */}
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    disabled
                                    value={provider.email}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-gray-50 text-gray-500 sm:text-sm cursor-not-allowed"
                                />
                                <p className="mt-1 text-xs text-gray-500">Contact support to change your email address.</p>
                            </div>

                            {/* Phone */}
                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    id="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>

                            {/* Address */}
                            <div>
                                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                                    Business Address
                                </label>
                                <input
                                    type="text"
                                    name="address"
                                    id="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                                    Description / Bio
                                </label>
                                <div className="mt-1">
                                    <textarea
                                        id="description"
                                        name="description"
                                        rows={4}
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border border-gray-300 rounded-md p-2"
                                        placeholder="Tell us about your services..."
                                    />
                                </div>
                                <p className="mt-2 text-sm text-gray-500">
                                    Brief description of your company and services offered.
                                </p>
                            </div>

                            {/* Service Types (Editable) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Registered Service Types
                                </label>
                                <div className="mt-2 flex flex-wrap gap-2 mb-2">
                                    {formData.service_types && formData.service_types.length > 0 ? (
                                        formData.service_types.map((typeId, idx) => {
                                            const service = availableServices.find(s => s.id === typeId);
                                            return (
                                                <span
                                                    key={typeId}
                                                    className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                                                >
                                                    {service ? service.title : 'Unknown Service'}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveService(typeId)}
                                                        className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:outline-none"
                                                    >
                                                        ×
                                                    </button>
                                                </span>
                                            );
                                        })
                                    ) : (
                                        <span className="text-gray-500 text-sm italic">No services selected</span>
                                    )}
                                </div>
                                <select
                                    onChange={handleAddService}
                                    value=""
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                                >
                                    <option value="" disabled>Add a service...</option>
                                    {availableServices
                                        .filter(s => !formData.service_types.includes(s.id))
                                        .map(service => (
                                            <option key={service.id} value={service.id}>
                                                {service.title}
                                            </option>
                                        ))
                                    }
                                </select>
                                <p className="mt-2 text-sm text-gray-500">
                                    Select services you want to offer.
                                </p>
                            </div>
                        </div>

                        <div className="pt-5 border-t border-gray-200 flex justify-end">
                            <Link
                                href="/provider/dashboard"
                                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 mr-3"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed"
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Account Status Card */}
                <div className="mt-8 bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-lg font-medium text-gray-900">Account Status</h2>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Verification Status</p>
                                <div className="mt-1">
                                    {provider.is_verified ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            Verified
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                            Pending Verification
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Provider ID</p>
                                <p className="mt-1 text-sm text-gray-900 font-mono">{provider.id}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
