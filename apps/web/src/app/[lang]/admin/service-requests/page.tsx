'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface ServiceRequest {
    id: string;
    user: {
        id: string;
        name: string;
        email: string;
        phone?: string;
        address?: string;
    };
    service: {
        id: string;
        title: string;
        short_description: string;
    };
    start_date: string;
    end_date: string;
    status: string;
    notes?: string;
    created_at: string;
    assigned_helper?: {
        id: string;
        first_name: string;
        last_name: string;
        contact_number: string;
    };
    provider?: {
        id: string;
        company_name: string;
    };
}

export default function AdminServiceRequestsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [providers, setProviders] = useState<{ id: string, company_name: string }[]>([]);
    const [selectedProviderId, setSelectedProviderId] = useState<string>('');

    useEffect(() => {
        if (!isLoading && (!user || user.role !== 'admin')) {
            router.push('/login');
        }
    }, [user, isLoading, router]);

    useEffect(() => {
        if (user?.role === 'admin') {
            fetchRequests();
        }
    }, [user]);

    const fetchRequests = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/admin/service-requests', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch service requests');
            }

            if (data.success) {
                setRequests(data.data);
            }
        } catch (err) {
            console.error('Error fetching service requests:', err);
            setError(err instanceof Error ? err.message : 'Failed to load service requests');
        } finally {
            setLoading(false);
        }
    };

    const fetchProviders = async (serviceId?: string) => {
        try {
            const token = localStorage.getItem('authToken');
            let url = '/api/admin/providers/active';
            if (serviceId) {
                url += `?serviceId=${serviceId}`;
            }
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setProviders(data.data);
            }
        } catch (err) {
            console.error('Failed to fetch providers:', err);
        }
    };

    const handleAssignProvider = async () => {
        if (!selectedRequest || !selectedProviderId) return;

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`/api/admin/service-requests/${selectedRequest.id}/assign-provider`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ providerId: selectedProviderId })
            });

            const data = await response.json();
            if (data.success) {
                alert('Provider assigned successfully');
                setShowModal(false);
                fetchRequests(); // Refresh list
            } else {
                alert(data.message || 'Failed to assign provider');
            }
        } catch (err) {
            console.error('Error assigning provider:', err);
            alert('An error occurred');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'assigned':
            case 'approved':
            case 'provider_accepted':
                return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Approved</span>;
            case 'rejected':
            case 'cancelled':
                return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">Rejected</span>;
            case 'completed':
                return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">Completed</span>;
            case 'requested':
            default:
                return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">Pending</span>;
        }
    };

    const filteredRequests = filterStatus === 'all'
        ? requests
        : requests.filter(req => req.status === filterStatus);

    if (isLoading || loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-slate-600">Loading...</div>
            </div>
        );
    }

    if (!user || user.role !== 'admin') {
        return null;
    }

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <Link href="/admin" className="text-blue-600 hover:text-blue-800 font-medium mb-2 inline-block">
                            ← Back to Dashboard
                        </Link>
                        <h1 className="text-3xl font-bold text-slate-900">Service Requests</h1>
                        <p className="text-slate-600 mt-1">Manage all user service requests</p>
                    </div>
                    <button
                        onClick={fetchRequests}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                    >
                        Refresh
                    </button>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="text-sm text-slate-600">Total Requests</div>
                        <div className="text-2xl font-bold text-slate-900">{requests.length}</div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="text-sm text-slate-600">Pending</div>
                        <div className="text-2xl font-bold text-yellow-600">
                            {requests.filter(r => r.status === 'requested').length}
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="text-sm text-slate-600">Approved</div>
                        <div className="text-2xl font-bold text-green-600">
                            {requests.filter(r => r.status === 'approved' || r.status === 'assigned').length}
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="text-sm text-slate-600">Rejected</div>
                        <div className="text-2xl font-bold text-red-600">
                            {requests.filter(r => r.status === 'rejected' || r.status === 'cancelled').length}
                        </div>
                    </div>
                </div>

                {/* Filter */}
                <div className="bg-white rounded-lg shadow p-4 mb-6">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Filter by Status</label>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value="all">All Requests</option>
                        <option value="requested">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="assigned">Assigned</option>
                        <option value="rejected">Rejected</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>

                {/* Requests Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {filteredRequests.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                            No service requests found.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
                                        <th className="px-6 py-3 font-medium">User</th>
                                        <th className="px-6 py-3 font-medium">Service</th>
                                        <th className="px-6 py-3 font-medium">Requested</th>
                                        <th className="px-6 py-3 font-medium">Scheduled</th>
                                        <th className="px-6 py-3 font-medium">Status</th>
                                        <th className="px-6 py-3 font-medium">Helper</th>
                                        <th className="px-6 py-3 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {filteredRequests.map((request) => (
                                        <tr key={request.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-900">{request.user.name}</div>
                                                <div className="text-xs text-slate-500">{request.user.email}</div>
                                                {request.user.phone && (
                                                    <div className="text-xs text-slate-500">{request.user.phone}</div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-900">{request.service.title}</div>
                                                <div className="text-xs text-slate-500">{request.service.short_description}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {new Date(request.created_at).toLocaleDateString()}
                                                <div className="text-xs text-slate-500">
                                                    {new Date(request.created_at).toLocaleTimeString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {new Date(request.start_date).toLocaleDateString()}
                                                <div className="text-xs text-slate-500">
                                                    to {new Date(request.end_date).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(request.status)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {request.assigned_helper ? (
                                                    <div>
                                                        <div className="font-medium">{request.assigned_helper.first_name} {request.assigned_helper.last_name}</div>
                                                        <div className="text-xs text-slate-500">{request.assigned_helper.contact_number}</div>
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400">Not assigned</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                                    onClick={() => {
                                                        setSelectedRequest(request);
                                                        setSelectedProviderId(''); // Reset selection
                                                        if (request.status === 'requested') {
                                                            fetchProviders(request.service.id);
                                                        }
                                                        setShowModal(true);
                                                    }}
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Detail Modal */}
                {showModal && selectedRequest && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            {/* Modal Header */}
                            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                                <h2 className="text-2xl font-bold text-slate-900">Service Request Details</h2>
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedRequest(null);
                                    }}
                                    className="text-slate-400 hover:text-slate-600 text-2xl font-bold"
                                >
                                    ×
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="p-6 space-y-6">
                                {/* User Information */}
                                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                    <h3 className="text-lg font-semibold text-blue-900 mb-3">User Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-blue-700">Name</label>
                                            <p className="text-blue-900 font-semibold">{selectedRequest.user.name}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-blue-700">Email</label>
                                            <p className="text-blue-900">{selectedRequest.user.email}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-blue-700">Phone</label>
                                            <p className="text-blue-900 font-semibold">
                                                {selectedRequest.user.phone || 'Not provided'}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-blue-700">Address</label>
                                            <p className="text-blue-900">
                                                {selectedRequest.user.address || 'Not provided'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Location Map */}
                                {selectedRequest.user.address && (
                                    <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                        <h3 className="text-lg font-semibold text-slate-900 mb-3">Location</h3>
                                        <div className="aspect-video bg-slate-200 rounded-lg overflow-hidden">
                                            <iframe
                                                width="100%"
                                                height="100%"
                                                frameBorder="0"
                                                style={{ border: 0 }}
                                                src={`https://www.google.com/maps/embed/v1/place?key=YOUR_GOOGLE_MAPS_API_KEY&q=${encodeURIComponent(selectedRequest.user.address)}`}
                                                allowFullScreen
                                            />
                                            {/* Fallback if no API key */}
                                            <div className="flex items-center justify-center h-full bg-slate-100">
                                                <div className="text-center p-4">
                                                    <svg className="w-12 h-12 mx-auto text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    <p className="text-sm text-slate-600 font-medium">{selectedRequest.user.address}</p>
                                                    <a
                                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedRequest.user.address)}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:text-blue-800 text-sm mt-2 inline-block"
                                                    >
                                                        Open in Google Maps →
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Service Information */}
                                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                    <h3 className="text-lg font-semibold text-green-900 mb-3">Service Details</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-green-700">Service Type</label>
                                            <p className="text-green-900 font-semibold">{selectedRequest.service.title}</p>
                                            <p className="text-sm text-green-700">{selectedRequest.service.short_description}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-green-700">Status</label>
                                            <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-green-700">Requested Date</label>
                                            <p className="text-green-900">
                                                {new Date(selectedRequest.created_at).toLocaleString()}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-green-700">Scheduled Period</label>
                                            <p className="text-green-900">
                                                {new Date(selectedRequest.start_date).toLocaleDateString()} - {new Date(selectedRequest.end_date).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Notes */}
                                {selectedRequest.notes && (
                                    <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                                        <h3 className="text-lg font-semibold text-yellow-900 mb-2">Notes</h3>
                                        <p className="text-yellow-900">{selectedRequest.notes}</p>
                                    </div>
                                )}

                                {/* Assign Provider */}
                                {selectedRequest.status === 'requested' && (
                                    <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                                        <h3 className="text-lg font-semibold text-indigo-900 mb-3">Assign Service Provider</h3>
                                        <div>
                                            <label className="block text-sm font-medium text-indigo-700 mb-2">Select Provider</label>
                                            {providers.length > 0 ? (
                                                <select
                                                    value={selectedProviderId}
                                                    onChange={(e) => setSelectedProviderId(e.target.value)}
                                                    className="w-full px-4 py-2 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                                >
                                                    <option value="">-- Select a Provider --</option>
                                                    {providers.map(p => (
                                                        <option key={p.id} value={p.id}>{p.company_name}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <p className="text-indigo-600">No active providers found for this service type.</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Assigned Provider */}
                                {selectedRequest.provider && (
                                    <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200 mb-4">
                                        <h3 className="text-lg font-semibold text-indigo-900 mb-3">Assigned Provider</h3>
                                        <div>
                                            <label className="block text-sm font-medium text-indigo-700">Company Name</label>
                                            <p className="text-indigo-900 font-semibold">{selectedRequest.provider.company_name}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Assigned Helper */}
                                {selectedRequest.assigned_helper && (
                                    <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                                        <h3 className="text-lg font-semibold text-purple-900 mb-3">Assigned Helper</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-purple-700">Name</label>
                                                <p className="text-purple-900 font-semibold">
                                                    {selectedRequest.assigned_helper.first_name} {selectedRequest.assigned_helper.last_name}
                                                </p>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-purple-700">Contact</label>
                                                <p className="text-purple-900">{selectedRequest.assigned_helper.contact_number}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
                                    <button
                                        onClick={() => {
                                            setShowModal(false);
                                            setSelectedRequest(null);
                                        }}
                                        className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 font-medium transition-colors"
                                    >
                                        Close
                                    </button>
                                    {selectedRequest.status === 'requested' && (
                                        <>
                                            <button
                                                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                onClick={handleAssignProvider}
                                                disabled={!selectedProviderId}
                                            >
                                                Approve & Assign
                                            </button>
                                            <button
                                                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors"
                                                onClick={() => {
                                                    // TODO: Implement reject functionality
                                                    alert('Reject functionality will be implemented');
                                                }}
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
