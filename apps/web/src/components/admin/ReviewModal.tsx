'use client';

import React, { useState } from 'react';

interface ReviewModalProps {
  isOpen: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  } | null;
  action: 'accept' | 'reject' | null;
  onClose: () => void;
  onSubmit: (userId: string, action: 'accept' | 'reject', reason?: string) => Promise<void>;
  isLoading: boolean;
}

export function ReviewModal({
  isOpen,
  user,
  action,
  onClose,
  onSubmit,
  isLoading,
}: ReviewModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (action === 'reject' && !reason.trim()) {
        setError('Please provide a rejection reason');
        return;
      }

      await onSubmit(user!.id, action!, reason);
      setReason('');
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    }
  };

  if (!isOpen || !user || !action) {
    return null;
  }

  const isReject = action === 'reject';
  const title = isReject ? 'Reject Registration' : 'Accept Registration';
  const buttonColor = isReject ? 'red' : 'green';
  const description = isReject
    ? `Are you sure you want to reject ${user.name}'s registration?`
    : `Are you sure you want to accept ${user.name}'s registration?`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full mx-4">
        <div className="p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-900">{title}</h2>

          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-semibold text-gray-700">Name:</span>{' '}
                <span className="text-gray-600">{user.name}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Email:</span>{' '}
                <span className="text-gray-600">{user.email}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Role:</span>{' '}
                <span className="capitalize text-gray-600">{user.role}</span>
              </div>
            </div>
          </div>

          <p className="text-gray-700 mb-6">{description}</p>

          {isReject && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Rejection Reason *
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please explain why this registration is being rejected..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-700 placeholder-gray-400"
                rows={4}
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-1">
                This reason will be displayed to the user
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className={`flex-1 px-4 py-2 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors ${
                isReject
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-green-500 hover:bg-green-600'
              }`}
            >
              {isLoading ? 'Processing...' : isReject ? 'Reject' : 'Accept'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
