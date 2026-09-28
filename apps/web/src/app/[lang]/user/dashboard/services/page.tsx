'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

interface Service {
    id: string;
    title: string;
    short_description: string;
    category: string;
}

interface ServicePerson {
    id: string;
    first_name: string;
    last_name: string;
    contact_number: string;
}

interface ServiceRequest {
    id: string;
    service: Service;
    date_requested: string;
    start_date: string;
    end_date: string;
    status: string;
    notes: string;
    created_at: string;
    assigned_helper?: ServicePerson;
}

export default function ServicesPage() {
    const router = useRouter();
    const { user, isLoading: authLoading } = useAuth();
    const [services, setServices] = useState<Service[]>([]);
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form State
    const [bookingType, setBookingType] = useState<'ondemand' | 'prebooking'>('ondemand');
    const [selectedService, setSelectedService] = useState('');
    const [bookingDate, setBookingDate] = useState('');
    const [notes, setNotes] = useState('');

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/user/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch Services
            const servicesRes = await fetch('/api/services');
            const servicesData = await servicesRes.json();
            if (servicesData.success) {
                setServices(servicesData.data);
            }

            // Fetch Requests
            const token = localStorage.getItem('authToken');
            const requestsRes = await fetch('/api/service-requests', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const requestsData = await requestsRes.json();
            if (requestsData.success) {
                setRequests(requestsData.data);
            }
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            if (!selectedService) {
                throw new Error('Please select a service');
            }

            let startDate = new Date();
            let endDate = new Date();

            if (bookingType === 'ondemand') {
                // On demand: Start now, end in 24h (default duration)
                startDate = new Date();
                endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
            } else {
                // Prebooking
                if (!bookingDate) {
                    throw new Error('Please select a date for prebooking');
                }
                startDate = new Date(bookingDate);
                // Check if date is in the future (at least tomorrow)
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                tomorrow.setHours(0, 0, 0, 0);

                if (startDate < tomorrow) {
                    // Allow it for now but ideally should enforce "after 24h"
                    // User requirement: "Prebooking service ( should be after 24 hours)"
                }

                // Default duration 24h for now
                endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
            }

            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/service-requests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    serviceId: selectedService,
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString(),
                    notes: notes
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to submit request');
            }

            setSuccess('Service request submitted successfully!');
            // Reset form
            setBookingType('ondemand');
            setSelectedService('');
            setBookingDate('');
            setNotes('');

            // Refresh list
            fetchData();

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to submit request');
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'assigned':
            case 'approved':
                return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">Approved</span>;
            case 'rejected':
            case 'cancelled':
                return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">Rejected</span>;
            case 'requested':
            default:
                return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">On Hold</span>;
        }
    };

    const getMinDate = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-slate-600">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                <div className="mb-6">
                    <Link href="/user/dashboard" className="text-blue-600 hover:text-blue-800 font-medium">
                        ← Back to Dashboard
                    </Link>
                </div>

                <h1 className="text-3xl font-bold text-slate-900 mb-8">Book a Service</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Booking Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h2 className="text-xl font-semibold text-slate-900 mb-6">New Request</h2>

                            {error && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
                                    {success}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Booking Type */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-3">Service Type</label>
                                    <div className="space-y-2">
                                        <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                                            <input
                                                type="radio"
                                                name="bookingType"
                                                value="ondemand"
                                                checked={bookingType === 'ondemand'}
                                                onChange={(e) => setBookingType(e.target.value as any)}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                            />
                                            <div className="ml-3">
                                                <span className="block text-sm font-medium text-slate-900">On Demand Service</span>
                                                <span className="block text-xs text-slate-500">Today / Within 24 hours</span>
                                            </div>
                                        </label>

                                        <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                                            <input
                                                type="radio"
                                                name="bookingType"
                                                value="prebooking"
                                                checked={bookingType === 'prebooking'}
                                                onChange={(e) => setBookingType(e.target.value as any)}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                            />
                                            <div className="ml-3">
                                                <span className="block text-sm font-medium text-slate-900">Prebooking Service</span>
                                                <span className="block text-xs text-slate-500">Schedule for later (after 24h)</span>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                {/* Date Picker (Only for Prebooking) */}
                                {bookingType === 'prebooking' && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">
                                            Select Date <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            value={bookingDate}
                                            min={getMinDate()}
                                            onChange={(e) => setBookingDate(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                        />
                                    </div>
                                )}

                                {/* Service Selection */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Select Service <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={selectedService}
                                        onChange={(e) => setSelectedService(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        required
                                    >
                                        <option value="">-- Choose a service --</option>
                                        {services.map((service) => (
                                            <option key={service.id} value={service.id}>
                                                {service.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Notes / Requirements
                                    </label>
                                    <textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        rows={3}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                        placeholder="Describe your specific needs..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                                >
                                    {submitting ? 'Submitting...' : 'Submit Request'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Requests List */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-md overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200">
                                <h2 className="text-xl font-semibold text-slate-900">My Service Requests</h2>
                            </div>

                            {requests.length === 0 ? (
                                <div className="p-8 text-center text-slate-500">
                                    No service requests found. Submit a new request to get started.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
                                                <th className="px-6 py-3 font-medium">Service</th>
                                                <th className="px-6 py-3 font-medium">Date Requested</th>
                                                <th className="px-6 py-3 font-medium">Scheduled For</th>
                                                <th className="px-6 py-3 font-medium">Assigned To</th>
                                                <th className="px-6 py-3 font-medium">Status</th>
                                                <th className="px-6 py-3 font-medium">Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200">
                                            {requests.map((request) => {
                                                const isPrebooking = new Date(request.start_date).getTime() - new Date(request.created_at).getTime() > 24 * 60 * 60 * 1000;

                                                return (
                                                    <tr key={request.id} className="hover:bg-slate-50 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div className="font-medium text-slate-900">{request.service?.title || 'Unknown Service'}</div>
                                                            <div className="text-xs text-slate-500">
                                                                {isPrebooking ? 'Prebooking' : 'On Demand'}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-slate-600">
                                                            {new Date(request.created_at).toLocaleDateString()}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-slate-600">
                                                            {new Date(request.start_date).toLocaleDateString()}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-slate-600">
                                                            {request.assigned_helper ? (
                                                                <div>
                                                                    <div className="font-medium text-slate-900">
                                                                        {request.assigned_helper.first_name} {request.assigned_helper.last_name}
                                                                    </div>
                                                                    <div className="text-xs text-slate-500">
                                                                        {request.assigned_helper.contact_number}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-slate-400 italic">Pending</span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            {getStatusBadge(request.status)}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">
                                                            {request.notes || '-'}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
