'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface FormData {
  company_name: string;
  email: string;
  contact_numbers: string[];
  address: string;
  services: string[];
  password: string;
  confirm_password: string;
  terms_accepted: boolean;
}

interface Service {
  id: string;
  title: string;
  short_description?: string;
  category?: string;
}

export default function ProviderRegistrationForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [availableServices, setAvailableServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  const [formData, setFormData] = useState<FormData>({
    company_name: '',
    email: '',
    contact_numbers: [''],
    address: '',
    services: [],
    password: '',
    confirm_password: '',
    terms_accepted: false,
  });

  // Fetch available services on component mount
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setServicesLoading(true);
        const response = await fetch('/api/services');
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          setAvailableServices(result.data);
        }
      } catch (err) {
        console.error('Failed to fetch services:', err);
      } finally {
        setServicesLoading(false);
      }
    };
    fetchServices();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
  };

  const handleContactChange = (index: number, value: string) => {
    const newContacts = [...formData.contact_numbers];
    newContacts[index] = value;
    setFormData(prev => ({
      ...prev,
      contact_numbers: newContacts
    }));
  };

  const addContactField = () => {
    setFormData(prev => ({
      ...prev,
      contact_numbers: [...prev.contact_numbers, '']
    }));
  };

  const removeContactField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      contact_numbers: prev.contact_numbers.filter((_, i) => i !== index)
    }));
  };

  const handleServiceChange = (serviceId: string) => {
    setFormData(prev => {
      const services = prev.services.includes(serviceId)
        ? prev.services.filter(s => s !== serviceId)
        : [...prev.services, serviceId];
      return { ...prev, services };
    });
  };

  const validateForm = (): boolean => {
    if (!formData.company_name.trim()) {
      setError('Company name is required');
      return false;
    }
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError('Valid email address is required');
      return false;
    }
    if (!formData.contact_numbers.some(c => c.trim())) {
      setError('At least one contact number is required');
      return false;
    }
    if (!formData.address.trim()) {
      setError('Company address is required');
      return false;
    }
    if (formData.services.length === 0) {
      setError('Please select at least one service');
      return false;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match');
      return false;
    }
    if (!formData.terms_accepted) {
      setError('Please accept the terms and conditions');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/provider/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_name: formData.company_name,
          email: formData.email,
          contact_numbers: formData.contact_numbers.filter(c => c.trim()),
          address: formData.address,
          services: formData.services,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Registration failed. Please try again.');
        return;
      }

      setSuccess('Registration successful! Your application is pending admin approval.');
      setTimeout(() => {
        router.push('/provider/login');
      }, 2000);
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      {/* Company Name */}
      <div>
        <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
          Company Name
        </label>
        <input
          type="text"
          id="company_name"
          name="company_name"
          value={formData.company_name}
          onChange={handleInputChange}
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email Address
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
      </div>

      {/* Contact Numbers */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Contact Numbers
        </label>
        <div className="space-y-2">
          {formData.contact_numbers.map((contact, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="tel"
                value={contact}
                onChange={(e) => handleContactChange(index, e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {formData.contact_numbers.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeContactField(index)}
                  className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addContactField}
            className="mt-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
          >
            + Add Another Contact
          </button>
        </div>
      </div>

      {/* Address */}
      <div>
        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
          Company Address
        </label>
        <textarea
          id="address"
          name="address"
          value={formData.address}
          onChange={handleInputChange}
          rows={3}
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
      </div>

      {/* Services Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Services Offered (Select at least one)
        </label>
        {servicesLoading ? (
          <div className="text-gray-500">Loading services...</div>
        ) : availableServices.length === 0 ? (
          <div className="text-red-500">No services available. Please contact support.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {availableServices.map(service => (
              <label key={service.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  value={service.id}
                  checked={formData.services.includes(service.id)}
                  onChange={(e) => handleServiceChange(e.target.value)}
                  className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                />
                <div className="ml-3">
                  <span className="text-gray-700 font-medium">{service.title}</span>
                  {service.short_description && (
                    <p className="text-sm text-gray-500">{service.short_description}</p>
                  )}
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          Password
        </label>
        <div className="relative mt-1">
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-500">Minimum 8 characters</p>
      </div>

      {/* Confirm Password */}
      <div>
        <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-700">
          Confirm Password
        </label>
        <input
          type={showPassword ? 'text' : 'password'}
          id="confirm_password"
          name="confirm_password"
          value={formData.confirm_password}
          onChange={handleInputChange}
          className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
      </div>

      {/* Terms & Conditions */}
      <div className="flex items-start">
        <input
          type="checkbox"
          id="terms_accepted"
          name="terms_accepted"
          checked={formData.terms_accepted}
          onChange={handleInputChange}
          className="h-4 w-4 text-primary-600 border-gray-300 rounded mt-1"
          required
        />
        <label htmlFor="terms_accepted" className="ml-2 text-sm text-gray-600">
          I agree to the Terms and Conditions and understand that my registration requires admin approval before I can start offering services.
        </label>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
          {success}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400 transition font-medium"
      >
        {loading ? 'Registering...' : 'Register Your Service Company'}
      </button>

      {/* Login Link */}
      <p className="text-center text-sm text-gray-600">
        Already registered?{' '}
        <Link href="/provider/login" className="text-primary-600 hover:underline">
          Sign in here
        </Link>
      </p>
    </form>
  );
}
