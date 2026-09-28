'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

interface ServiceRequest {
    id: string;
    user: {
        id: string;
        name: string;
        email: string;
        phone: string;
        address: string;
    };
    service: {
        id: string;
        title: string;
    };
    assigned_helper: {
        id: string;
        first_name: string;
        last_name: string;
        contact_number: string;
    } | null;
    date_requested: string;
    start_date: string;
    end_date: string;
    status: string;
    notes: string;
    created_at: string;
}

interface Helper {
    id: string;
    first_name: string;
    last_name: string;
    contact_number: string;
    city: string;
    service_types: string[];
    provider: {
        company_name: string;
    };
}

export default function AdminServicesPage() {
    const router = useRouter();
    const { user, isLoading: authLoading } = useAuth();
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [helpers, setHelpers] = useState<Helper[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal State
    const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
    const [selectedHelper, setSelectedHelper] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'admin')) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user?.role === 'admin') {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('authToken');
            const headers = { 'Authorization': `Bearer ${token}` };

            // Fetch Requests
            const requestsRes = await fetch('/api/admin/service-requests', { headers });
            const requestsData = await requestsRes.json();
            if (requestsData.success) {
                setRequests(requestsData.data);
            }

            // Fetch Helpers
            const helpersRes = await fetch('/api/admin/service-persons', { headers });
            const helpersData = await helpersRes.json();
            if (helpersData.success) {
                setHelpers(helpersData.data);
            }
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const openAssignModal = (request: ServiceRequest) => {
        setSelectedRequest(request);
        setSelectedHelper('');
        setIsModalOpen(true);
    };

    const closeAssignModal = () => {
        setSelectedRequest(null);
        setSelectedHelper('');
        setIsModalOpen(false);
    };

    const handleAssign = async () => {
        if (!selectedRequest || !selectedHelper) return;

        setAssigning(true);
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`/api/admin/service-requests/${selectedRequest.id}/assign`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ helperId: selectedHelper })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Failed to assign helper');
            }

            // Update local state
            setRequests(prev => prev.map(req => {
                if (req.id === selectedRequest.id) {
                    const helper = helpers.find(h => h.id === selectedHelper);
                    return {
                        ...req,
                        status: 'assigned',
                        assigned_helper: helper ? {
                            id: helper.id,
                            first_name: helper.first_name,
                            last_name: helper.last_name,
                            contact_number: helper.contact_number
                        } : null
                    };
                }
                return req;
            }));

            closeAssignModal();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to assign helper');
        } finally {
            setAssigning(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'assigned':
            case 'approved':
                return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">Assigned</span>;
            case 'rejected':
            case 'cancelled':
                return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">Rejected</span>;
            case 'requested':
            default:
                return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">Pending</span>;
        }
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
            <div className="max-w-7xl mx-auto">
                <div className="mb-6 flex justify-between items-center">
                    <div>
                        <Link href="/admin/dashboard" className="text-blue-600 hover:text-blue-800 font-medium mb-2 inline-block">
                            ← Back to Dashboard
                        </Link>
                        <h1 className="text-3xl font-bold text-slate-900">Service Requests Management</h1>
                    </div>
                    <button
                        onClick={fetchData}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        Refresh
                    </button>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
                                    <th className="px-6 py-3 font-medium">User</th>
                                    <th className="px-6 py-3 font-medium">Service Details</th>
                                    <th className="px-6 py-3 font-medium">Schedule</th>
                                    <th className="px-6 py-3 font-medium">Assigned Helper</th>
                                    <th className="px-6 py-3 font-medium">Status</th>
                                    <th className="px-6 py-3 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {requests.map((request) => (
                                    <tr key={request.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900">{request.user?.name || 'Unknown'}</div>
                                            <div className="text-sm text-slate-500">{request.user?.phone}</div>
                                            <div className="text-xs text-slate-400 mt-1 max-w-[150px] truncate" title={request.user?.address}>
                                                {request.user?.address}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900">{request.service?.title}</div>
                                            {request.notes && (
                                                <div className="text-xs text-slate-500 mt-1 italic max-w-[200px] truncate" title={request.notes}>
                                                    "{request.notes}"
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <div>Start: {new Date(request.start_date).toLocaleDateString()}</div>
                                            <div>End: {new Date(request.end_date).toLocaleDateString()}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {request.assigned_helper ? (
                                                <div>
                                                    <div className="font-medium text-slate-900">
                                                        {request.assigned_helper.first_name} {request.assigned_helper.last_name}
                                                    </div>
                                                    <div className="text-xs text-slate-500">{request.assigned_helper.contact_number}</div>
                                                </div>
                                            ) : (
                                                <span className="text-slate-400 italic">Unassigned</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(request.status)}
                                        </td>
                                        <td className="px-6 py-4">
                                            {request.status === 'requested' && (
                                                <button
                                                    onClick={() => openAssignModal(request)}
                                                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                                                >
                                                    Assign
                                                </button>
                                            )}
                                            {request.status === 'assigned' && (
                                                <button
                                                    onClick={() => openAssignModal(request)}
                                                    className="px-3 py-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                >
                                                    Reassign
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {requests.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                                            No service requests found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Assignment Modal */}
            {isModalOpen && selectedRequest && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <h3 className="text-xl font-bold text-slate-900 mb-4">Assign Helper</h3>

                        <div className="mb-4">
                            <p className="text-sm text-slate-600 mb-1">Service Request:</p>
                            <p className="font-medium text-slate-900">{selectedRequest.service.title}</p>
                            <p className="text-sm text-slate-500">for {selectedRequest.user.name}</p>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Select Helper
                            </label>
                            <select
                                value={selectedHelper}
                                onChange={(e) => setSelectedHelper(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">-- Choose a helper --</option>
                                {helpers.map((helper) => (
                                    <option key={helper.id} value={helper.id}>
                                        {helper.first_name} {helper.last_name} ({helper.city}) - {helper.provider.company_name}
                                    </option>
                                ))}
                            </select>
                            {selectedHelper && (
                                <div className="mt-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                                    <p><strong>Services:</strong> {helpers.find(h => h.id === selectedHelper)?.service_types.join(', ') || 'None'}</p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={closeAssignModal}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAssign}
                                disabled={!selectedHelper || assigning}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
                            >
                                {assigning ? 'Assigning...' : 'Confirm Assignment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
