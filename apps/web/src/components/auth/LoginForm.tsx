'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import type { LoginRequestPayload, ValidationErrors } from '@golden-ages/common';

export default function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState<LoginRequestPayload>({
    email_or_phone: '',
    password: '',
  });

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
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
      const response = await fetch('/api/auth/login', {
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

      // TODO: Store token in localStorage or cookies
      // localStorage.setItem('authToken', data.token);

      setSuccessMessage('Login successful! Redirecting...');

      // Store user data in localStorage via AuthContext
      if (data.user) {
        console.log('[LoginForm] User from API response:', data.user);
        // localStorage.setItem('user', JSON.stringify(data.user)); // Handled by auth.login

        login(data.user, data.token);

        if (data.token) {
          console.log('Stored authToken for user:', data.user?.email || 'unknown', 'Role:', data.user?.role)
        }
      }

      // Redirect based on user role
      const redirectPath = data.user?.role === 'admin' ? '/admin' : '/user/dashboard';
      console.log('[LoginForm] Redirecting to:', redirectPath, 'after 1500ms');

      setTimeout(() => {
        router.push(redirectPath);
      }, 1500);
    } catch (error) {
      setErrors({
        submit: 'An error occurred. Please try again later.',
      });
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <Image
            src="/golden-ages-high-resolution-logo.png"
            alt="Golden Ages Logo"
            width={80}
            height={80}
            className="h-16 w-auto mx-auto mb-4"
          />
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Welcome Back
          </h1>
          <p className="text-slate-600">
            Sign in to your Golden Ages account
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div
            className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg"
            role="alert"
            aria-live="polite"
          >
            <p className="text-green-800 font-medium">{successMessage}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Email or Phone Field */}
          <div>
            <label
              htmlFor="email_or_phone"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Email or Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="email_or_phone"
              name="email_or_phone"
              value={formData.email_or_phone}
              onChange={handleInputChange}
              disabled={isLoading}
              className={`w-full px-4 py-2 text-base rounded-lg border transition-colors ${errors.email_or_phone
                ? 'border-red-300 bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500'
                : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                }`}
              placeholder="you@example.com or +91-9876543210"
              aria-invalid={!!errors.email_or_phone}
              aria-describedby={errors.email_or_phone ? 'email_or_phone-error' : undefined}
            />
            {errors.email_or_phone && (
              <p id="email_or_phone-error" className="mt-1 text-sm text-red-600">
                {errors.email_or_phone}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-500">
              Enter your email address or phone number to sign in
            </p>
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
                  : 'border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                  }`}
                placeholder="Enter your password"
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
            {errors.password && (
              <p id="password-error" className="mt-1 text-sm text-red-600">
                {errors.password}
              </p>
            )}
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="w-4 h-4 text-blue-600 bg-white border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                aria-label="Remember me"
              />
              <span className="ml-2 text-sm text-slate-600">Remember me</span>
            </label>
            <Link
              href="/forgot-password"
              className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div
              className="p-4 bg-red-50 border border-red-200 rounded-lg"
              role="alert"
              aria-live="polite"
            >
              <p className="text-red-800 font-medium">{errors.submit}</p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors py-3 text-lg font-semibold rounded-lg text-white"
            aria-busy={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        {/* Register Link */}
        <div className="mt-8 text-center">
          <p className="text-slate-600">
            Don&apos;t have an account?{' '}
            <Link
              href="/user/register"
              className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
            >
              Create one here
            </Link>
          </p>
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
