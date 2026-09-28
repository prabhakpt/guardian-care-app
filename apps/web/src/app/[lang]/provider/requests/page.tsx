'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

interface ServiceRequest {
    id: string;
    user: {
        id: string;
        name: string;
        phone: string;
        address: string;
    };
    service: {
        title: string;
        short_description: string;
    };
    status: string;
    created_at: string;
    start_date: string;
    end_date: string;
    assigned_helper?: {
        id: string;
        first_name: string;
        last_name: string;
    };
}

interface ServicePerson {
    id: string;
    first_name: string;
    last_name: string;
    contact_number: string;
}

export default function ProviderRequestsPage() {
    const router = useRouter();
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [helpers, setHelpers] = useState<ServicePerson[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
    const [selectedHelperId, setSelectedHelperId] = useState<string>('');
    const [showModal, setShowModal] = useState(false);
    const [providerId, setProviderId] = useState<string>('');

    useEffect(() => {
        const session = localStorage.getItem('provider_session');
        if (!session) {
            router.push('/provider/login');
            return;
        }
        try {
            const data = JSON.parse(session);
            setProviderId(data.id);
            fetchRequests();
            fetchHelpers(data.id);
        } catch (e) {
            router.push('/provider/login');
        }
    }, []);

    const fetchRequests = async () => {
        try {
            const res = await fetch('/api/provider/service-requests');
            const data = await res.json();
            if (data.success) {
                setRequests(data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchHelpers = async (pId: string) => {
        try {
            const res = await fetch('/api/provider/service-persons', {
                headers: {
                    'x-provider-id': pId
                }
            });
            const data = await res.json();
            if (data.servicePersons) {
                setHelpers(data.servicePersons);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleAssignHelper = async () => {
        if (!selectedRequest || !selectedHelperId) return;

        try {
            const res = await fetch(`/api/provider/service-requests/${selectedRequest.id}/assign-helper`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ helperId: selectedHelperId })
            });
            const data = await res.json();
            if (data.success) {
                alert('Helper assigned successfully!');
                setShowModal(false);
                fetchRequests();
            } else {
                alert(data.message || 'Failed to assign helper');
            }
        } catch (err) {
            alert('An error occurred');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'assigned':
                return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Assigned</span>;
            case 'provider_accepted':
                return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">New Request</span>;
            case 'completed':
                return <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-semibold">Completed</span>;
            default:
                return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">{status}</span>;
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Service Requests</h1>
                        <p className="text-gray-600 mt-2">Manage user requests and assign helpers</p>
                    </div>
                    <Link href="/provider/dashboard" className="text-blue-600 hover:text-blue-800 font-medium">
                        ← Back to Dashboard
                    </Link>
                </div>

                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Details</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Helper</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {requests.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                                            No requests found.
                                        </td>
                                    </tr>
                                ) : (
                                    requests.map((req) => (
                                        <tr key={req.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(req.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-gray-900">{req.user.name}</div>
                                                <div className="text-sm text-gray-500">{req.user.phone}</div>
                                                <div className="text-xs text-gray-500">{req.user.address}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">{req.service.title}</div>
                                                <div className="text-xs text-gray-500">
                                                    {new Date(req.start_date).toLocaleDateString()} - {new Date(req.end_date).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                {getStatusBadge(req.status)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {req.assigned_helper ? (
                                                    <span className="font-medium text-indigo-600">
                                                        {req.assigned_helper.first_name} {req.assigned_helper.last_name}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400">Unassigned</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium">
                                                {/* Only allow assignment if not completed/cancelled */}
                                                {(req.status === 'provider_accepted' || req.status === 'assigned') && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedRequest(req);
                                                            setSelectedHelperId(req.assigned_helper?.id || (helpers.length > 0 ? helpers[0].id : ''));
                                                            setShowModal(true);
                                                        }}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        {req.assigned_helper ? 'Reassign' : 'Assign Helper'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Modal */}
                {showModal && selectedRequest && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Assign Helper</h2>
                            <p className="text-gray-600 mb-6">
                                Select a helper for <strong>{selectedRequest.service.title}</strong> service at <strong>{selectedRequest.user.address}</strong>.
                            </p>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Service Person
                                </label>
                                {helpers.length > 0 ? (
                                    <select
                                        value={selectedHelperId}
                                        onChange={(e) => setSelectedHelperId(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="">-- Select Helper --</option>
                                        {helpers.map(h => (
                                            <option key={h.id} value={h.id}>
                                                {h.first_name} {h.last_name} ({h.contact_number})
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <p className="text-red-500 text-sm">
                                        No active service persons found. Please add a service person first.
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAssignHelper}
                                    disabled={!selectedHelperId}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
                                >
                                    Confirm Assignment
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
