'use client';

import { useState } from 'react';

interface Address {
  id: string;
  label: string; // e.g., "Home", "Work", "Other"
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isPrimary: boolean;
  latitude?: number;
  longitude?: number;
}

interface AddressManagerProps {
  addresses: Address[];
  onAddressesChange: (addresses: Address[]) => void;
}

export function AddressManager({ addresses, onAddressesChange }: AddressManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Address>({
    id: '',
    label: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    isPrimary: false,
  });

  const handleAddNew = () => {
    setFormData({
      id: Date.now().toString(),
      label: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      isPrimary: addresses.length === 0, // First address is primary by default
    });
    setIsAdding(true);
    setEditingId(null);
  };

  const handleEdit = (address: Address) => {
    setFormData(address);
    setEditingId(address.id);
    setIsAdding(false);
  };

  const handleSave = () => {
    if (!formData.label || !formData.street || !formData.city) {
      alert('Please fill in all required fields');
      return;
    }

    if (editingId) {
      // Update existing
      const updated = addresses.map((a) => (a.id === editingId ? formData : a));
      onAddressesChange(updated);
      setEditingId(null);
    } else {
      // Add new
      const newAddresses = [...addresses];
      if (formData.isPrimary) {
        newAddresses.forEach((a) => (a.isPrimary = false));
      }
      newAddresses.push(formData);
      onAddressesChange(newAddresses);
      setIsAdding(false);
    }

    // Reset form
    setFormData({
      id: '',
      label: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      isPrimary: false,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this address?')) {
      const filtered = addresses.filter((a) => a.id !== id);
      // If deleted address was primary, make first one primary
      if (filtered.length > 0 && addresses.find((a) => a.id === id)?.isPrimary) {
        filtered[0].isPrimary = true;
      }
      onAddressesChange(filtered);
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({
      id: '',
      label: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      isPrimary: false,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Addresses</h3>
        {!isAdding && !editingId && (
          <button
            onClick={handleAddNew}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            + Add Address
          </button>
        )}
      </div>

      {/* Address List */}
      <div className="space-y-3">
        {addresses.map((address) => (
          <div
            key={address.id}
            className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-gray-300"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">{address.label}</span>
                  {address.isPrimary && (
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                      Primary
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-1">{address.street}</p>
                <p className="text-sm text-gray-600">
                  {address.city}, {address.state} {address.zipCode}
                </p>
                <p className="text-sm text-gray-600">{address.country}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(address)}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(address.id)}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Form */}
      {(isAdding || editingId) && (
        <div className="bg-white p-6 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-gray-900 mb-4">
            {editingId ? 'Edit Address' : 'Add New Address'}
          </h4>

          <div className="space-y-4">
            {/* Label */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address Label (Home, Work, etc.) *
              </label>
              <input
                type="text"
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                placeholder="e.g., Home, Work, Vacation"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Street */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Street Address *
              </label>
              <input
                type="text"
                value={formData.street}
                onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                placeholder="123 Main Street"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* City & State */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="New York"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State/Province
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="NY"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Zip Code & Country */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Zip/Postal Code
                </label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  placeholder="10001"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  placeholder="USA"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Primary Address Checkbox */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isPrimary"
                checked={formData.isPrimary}
                onChange={(e) => setFormData({ ...formData, isPrimary: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              />
              <label htmlFor="isPrimary" className="ml-2 text-sm text-gray-700">
                Set as primary address
              </label>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                {editingId ? 'Update Address' : 'Add Address'}
              </button>
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
