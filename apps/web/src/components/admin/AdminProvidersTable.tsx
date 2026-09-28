'use client';

import { useEffect, useState } from 'react';

interface Service {
  id: string;
  title: string;
}

interface ProviderService {
  id: string;
  service: Service;
}

interface ServiceProvider {
  id: string;
  company_name: string;
  email: string;
  contact_numbers: string[];
  address: string;
  is_active: boolean;
  rejected_reason: string | null;
  created_at: string;
  approved_at: string | null;
  services: ProviderService[];
}

interface ProviderStats {
  total: number;
  pending: number;
  active: number;
  rejected: number;
}

export function AdminProvidersTable() {
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'rejected'>('pending');
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [stats, setStats] = useState<ProviderStats>({
    total: 0,
    pending: 0,
    active: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/providers', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        switch (activeTab) {
          case 'pending':
            setProviders(data.pending);
            break;
          case 'active':
            setProviders(data.active);
            break;
          case 'rejected':
            setProviders(data.rejected);
            break;
        }
      } else {
        setError('Failed to load providers');
      }
    } catch (err) {
      console.error('Error fetching providers:', err);
      setError('An error occurred while loading providers');
    } finally {
      setLoading(false);
    }
  };

  const updateProvidersForTab = (data: any) => {
    switch (activeTab) {
      case 'pending':
        setProviders(data.pending);
        break;
      case 'active':
        setProviders(data.active);
        break;
      case 'rejected':
        setProviders(data.rejected);
        break;
    }
  };

  useEffect(() => {
    fetchProviders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleApprove = async (provider_id: string) => {
    try {
      const response = await fetch('/api/admin/providers/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ provider_id })
      });

      if (response.ok) {
        setError('');
        await fetchProviders();
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to approve provider');
      }
    } catch (err) {
      console.error('Error approving provider:', err);
      setError('An error occurred');
    }
  };

  const handleRejectClick = (provider_id: string) => {
    setRejectingId(provider_id);
    setRejectReason('');
  };

  const handleRejectConfirm = async (provider_id: string) => {
    if (!rejectReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    try {
      const response = await fetch('/api/admin/providers/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ provider_id, reason: rejectReason })
      });

      if (response.ok) {
        setError('');
        setRejectingId(null);
        setRejectReason('');
        await fetchProviders();
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to reject provider');
      }
    } catch (err) {
      console.error('Error rejecting provider:', err);
      setError('An error occurred');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex-1 py-4 px-6 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'pending'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Pending ({stats.pending})
          </button>
          <button
            onClick={() => setActiveTab('active')}
            className={`flex-1 py-4 px-6 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'active'
                ? 'border-green-600 text-green-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Approved ({stats.active})
          </button>
          <button
            onClick={() => setActiveTab('rejected')}
            className={`flex-1 py-4 px-6 text-center font-medium border-b-2 transition-colors ${
              activeTab === 'rejected'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Rejected ({stats.rejected})
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border-b border-red-200 text-red-700">
          {error}
        </div>
      )}

      {/* Content */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading providers...</div>
        ) : providers.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No {activeTab} service providers
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Company Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Services
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                  Applied On
                </th>
                {activeTab === 'pending' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {providers.map((provider) => (
                <tr key={provider.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {provider.company_name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{provider.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {provider.contact_numbers.join(', ')}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <div className="flex flex-wrap gap-1">
                      {provider.services.map((ps) => (
                        <span
                          key={ps.id}
                          className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                        >
                          {ps.service.title}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(provider.created_at).toLocaleDateString()}
                  </td>
                  {activeTab === 'pending' && (
                    <td className="px-6 py-4 text-sm space-y-2">
                      <button
                        onClick={() => handleApprove(provider.id)}
                        className="w-full px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition font-medium text-xs"
                      >
                        Approve
                      </button>
                      {rejectingId === provider.id ? (
                        <div className="space-y-2">
                          <textarea
                            placeholder="Rejection reason..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded text-xs"
                            rows={2}
                          />
                          <button
                            onClick={() => handleRejectConfirm(provider.id)}
                            className="w-full px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition font-medium text-xs"
                          >
                            Confirm Reject
                          </button>
                          <button
                            onClick={() => setRejectingId(null)}
                            className="w-full px-3 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 transition font-medium text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleRejectClick(provider.id)}
                          className="w-full px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition font-medium text-xs"
                        >
                          Reject
                        </button>
                      )}
                    </td>
                  )}
                  {activeTab === 'rejected' && provider.rejected_reason && (
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <span className="text-red-600">{provider.rejected_reason}</span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
