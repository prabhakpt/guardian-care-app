'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface ServicePerson {
    id: string;
    first_name: string;
    last_name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    contact_number: string;
    aadhar_number: string;
    photo_url: string | null;
    service_types: string[];
    is_active: boolean;
    created_at: string;
}

interface ServicePersonsListProps {
    providerId: string;
    refreshTrigger: number;
}

export default function ServicePersonsList({
    providerId,
    refreshTrigger,
}: ServicePersonsListProps) {
    const [servicePersons, setServicePersons] = useState<ServicePerson[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        fetchServicePersons();
    }, [refreshTrigger]);

    const fetchServicePersons = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/provider/service-persons', {
                headers: {
                    'x-provider-id': providerId,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch service persons');
            }

            setServicePersons(data.servicePersons);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch service persons');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this service person?')) {
            return;
        }

        setDeletingId(id);

        try {
            const response = await fetch(`/api/provider/service-persons/${id}`, {
                method: 'DELETE',
                headers: {
                    'x-provider-id': providerId,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to delete service person');
            }

            // Remove from list
            setServicePersons((prev) => prev.filter((person) => person.id !== id));
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete service person');
        } finally {
            setDeletingId(null);
        }
    };

    const toggleActive = async (id: string, currentStatus: boolean) => {
        try {
            const response = await fetch(`/api/provider/service-persons/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-provider-id': providerId,
                },
                body: JSON.stringify({ is_active: !currentStatus }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update service person');
            }

            // Update in list
            setServicePersons((prev) =>
                prev.map((person) =>
                    person.id === id ? { ...person, is_active: !currentStatus } : person
                )
            );
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to update service person');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="text-gray-500">Loading service persons...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                {error}
            </div>
        );
    }

    if (servicePersons.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <div className="text-4xl mb-4">👥</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Service Persons Added Yet
                </h3>
                <p className="text-gray-600">
                    Click the "Add Service Person" button to get started.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
                Service Persons ({servicePersons.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {servicePersons.map((person) => (
                    <div
                        key={person.id}
                        className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
                    >
                        {/* Photo */}
                        <div className="flex justify-center mb-4">
                            <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-gray-200">
                                {person.photo_url ? (
                                    <Image
                                        src={person.photo_url}
                                        alt={`${person.first_name} ${person.last_name}`}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gray-300 flex items-center justify-center text-3xl text-gray-600">
                                        👤
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Name */}
                        <h4 className="text-lg font-bold text-gray-900 text-center mb-3">
                            {person.first_name} {person.last_name}
                        </h4>

                        {/* Details */}
                        <div className="space-y-2 text-sm mb-4">
                            <div>
                                <span className="text-gray-600">Contact:</span>
                                <p className="font-medium text-gray-900">{person.contact_number}</p>
                            </div>
                            <div>
                                <span className="text-gray-600">Aadhar:</span>
                                <p className="font-medium text-gray-900">
                                    {person.aadhar_number.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3')}
                                </p>
                            </div>
                            <div>
                                <span className="text-gray-600">Location:</span>
                                <p className="font-medium text-gray-900">
                                    {person.city}, {person.state} - {person.pincode}
                                </p>
                            </div>
                            <div>
                                <span className="text-gray-600">Address:</span>
                                <p className="font-medium text-gray-900 line-clamp-2">
                                    {person.address}
                                </p>
                            </div>
                            {/* Service Types */}
                            {person.service_types && person.service_types.length > 0 && (
                                <div>
                                    <span className="text-gray-600">Services:</span>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {person.service_types.map((type) => (
                                            <span
                                                key={type}
                                                className="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full border border-blue-100"
                                            >
                                                {type}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Status Badge */}
                        <div className="mb-4">
                            <span
                                className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${person.is_active
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                                    }`}
                            >
                                {person.is_active ? '✓ Active' : '○ Inactive'}
                            </span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => toggleActive(person.id, person.is_active)}
                                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${person.is_active
                                    ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                                    : 'bg-green-100 text-green-800 hover:bg-green-200'
                                    }`}
                            >
                                {person.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                                onClick={() => handleDelete(person.id)}
                                disabled={deletingId === person.id}
                                className="px-3 py-2 bg-red-100 text-red-800 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {deletingId === person.id ? '...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
