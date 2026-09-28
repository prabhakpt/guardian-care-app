'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';

interface AdminRegistrationData {
  email: string;
  password: string;
  password_confirm: string;
  name: string;
  phone?: string;
  admin_code: string; // Secret code for admin registration
  organization_name?: string;
  designation?: string;
}

interface ValidationErrors {
  [key: string]: string;
}

export default function AdminRegistrationForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState<AdminRegistrationData>({
    email: '',
    password: '',
    password_confirm: '',
    name: '',
    phone: '',
    admin_code: '',
    organization_name: '',
    designation: '',
  });

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');

    try {
      const response = await fetch('/api/auth/admin-register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors(data.errors || { submit: data.message });
        return;
      }

      setSuccessMessage('Admin registration successful! Redirecting to login...');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (error) {
      setErrors({
        submit: 'An error occurred. Please try again later.',
      });
      console.error('Admin registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-2xl p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="text-4xl">👨‍💼</div>
            <h1 className="text-3xl font-bold text-slate-900">Admin Registration</h1>
          </div>
          <p className="text-center text-slate-600">
            Register as an administrator for Golden Ages
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div
            className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg"
            role="alert"
            aria-live="polite"
          >
            <p className="text-green-800 font-medium">✓ {successMessage}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Admin Code - Security Field */}
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
            <label
              htmlFor="admin_code"
              className="block text-sm font-bold text-yellow-900 mb-2"
            >
              Admin Registration Code <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="admin_code"
              name="admin_code"
              value={formData.admin_code}
              onChange={handleInputChange}
              disabled={isLoading}
              className={`w-full px-4 py-2 text-base rounded-lg border transition-colors ${errors.admin_code
                  ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500'
                  : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500'
                }`}
              placeholder="Enter admin registration code"
              aria-invalid={!!errors.admin_code}
              aria-describedby={errors.admin_code ? 'admin_code-error' : undefined}
            />
            {errors.admin_code && (
              <p id="admin_code-error" className="mt-1 text-sm text-red-600">
                {errors.admin_code}
              </p>
            )}
            <p className="mt-2 text-xs text-yellow-700">
              Contact Golden Ages management for admin registration code
            </p>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={isLoading}
                className={`w-full px-4 py-2 text-base rounded-lg border transition-colors ${errors.name
                    ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500'
                    : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500'
                  }`}
                placeholder="John Doe"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && (
                <p id="name-error" className="mt-1 text-sm text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Designation */}
            <div>
              <label
                htmlFor="designation"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Designation <span className="text-red-500">*</span>
              </label>
              <select
                id="designation"
                name="designation"
                value={formData.designation || ''}
                onChange={handleInputChange}
                disabled={isLoading}
                className={`w-full px-4 py-2 text-base rounded-lg border transition-colors ${errors.designation
                    ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500'
                    : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500'
                  }`}
                aria-invalid={!!errors.designation}
                aria-describedby={errors.designation ? 'designation-error' : undefined}
              >
                <option value="">Select Designation</option>
                <option value="manager">Manager</option>
                <option value="supervisor">Supervisor</option>
                <option value="coordinator">Coordinator</option>
                <option value="director">Director</option>
                <option value="executive">Executive</option>
              </select>
              {errors.designation && (
                <p id="designation-error" className="mt-1 text-sm text-red-600">
                  {errors.designation}
                </p>
              )}
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={isLoading}
              className={`w-full px-4 py-2 text-base rounded-lg border transition-colors ${errors.email
                  ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500'
                  : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500'
                }`}
              placeholder="admin@example.com"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Phone Number <span className="text-gray-400">(Optional)</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              disabled={isLoading}
              className={`w-full px-4 py-2 text-base rounded-lg border transition-colors ${errors.phone
                  ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500'
                  : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500'
                }`}
              placeholder="+91-9876543210"
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
            />
            {errors.phone && (
              <p id="phone-error" className="mt-1 text-sm text-red-600">
                {errors.phone}
              </p>
            )}
          </div>

          {/* Organization Name */}
          <div>
            <label
              htmlFor="organization_name"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Organization Name <span className="text-gray-400">(Optional)</span>
            </label>
            <input
              type="text"
              id="organization_name"
              name="organization_name"
              value={formData.organization_name}
              onChange={handleInputChange}
              disabled={isLoading}
              className="w-full px-4 py-2 text-base rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
              placeholder="Your Organization"
            />
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                disabled={isLoading}
                className={`w-full px-4 py-2 text-base rounded-lg border transition-colors pr-12 ${errors.password
                    ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500'
                    : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500'
                  }`}
                placeholder="Enter a strong password"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={isLoading}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Min 8 characters with uppercase, number, and special character
            </p>
            {errors.password && (
              <p id="password-error" className="mt-1 text-sm text-red-600">
                {errors.password}
              </p>
            )}
          </div>

          {/* Password Confirmation */}
          <div>
            <label
              htmlFor="password_confirm"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="password_confirm"
              name="password_confirm"
              value={formData.password_confirm}
              onChange={handleInputChange}
              disabled={isLoading}
              className={`w-full px-4 py-2 text-base rounded-lg border transition-colors ${errors.password_confirm
                  ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500'
                  : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500'
                }`}
              placeholder="Confirm your password"
              aria-invalid={!!errors.password_confirm}
              aria-describedby={errors.password_confirm ? 'password_confirm-error' : undefined}
            />
            {errors.password_confirm && (
              <p id="password_confirm-error" className="mt-1 text-sm text-red-600">
                {errors.password_confirm}
              </p>
            )}
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div
              className="p-4 bg-red-50 border border-red-200 rounded-lg"
              role="alert"
              aria-live="polite"
            >
              <p className="text-red-800 font-medium">❌ {errors.submit}</p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 disabled:cursor-not-allowed transition-colors py-3 text-lg font-semibold rounded-lg text-white"
            aria-busy={isLoading}
          >
            {isLoading ? 'Creating Admin Account...' : 'Create Admin Account'}
          </Button>
        </form>

        {/* Links */}
        <div className="mt-8 space-y-4">
          <div className="text-center">
            <p className="text-slate-600">
              Already have an account?{' '}
              <Link
                href="/login"
                className="text-purple-600 hover:text-purple-700 font-semibold transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>


        </div>

        {/* Footer Links */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="flex justify-center gap-4 text-xs text-slate-500">
            <Link href="/terms" className="hover:text-slate-700 transition-colors">
              Terms of Service
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-slate-700 transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
