'use client';

import { useState, FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [userType, setUserType] = useState<'user' | 'provider'>('user');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [resetLink, setResetLink] = useState('');

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');
        setResetLink('');

        try {
            const response = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, userType }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || 'An error occurred');
                return;
            }

            setSuccess(data.message);
            if (data.resetLink) {
                setResetLink(data.resetLink);
            }
        } catch (err) {
            setError('An error occurred. Please try again later.');
            console.error('Forgot password error:', err);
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
                        Forgot Password?
                    </h1>
                    <p className="text-slate-600">
                        Enter your email to receive password reset instructions
                    </p>
                </div>

                {/* Success Message */}
                {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-green-800 font-medium">{success}</p>
                        {resetLink && (
                            <div className="mt-3">
                                <p className="text-sm text-green-700 mb-2">Development Mode - Reset Link:</p>
                                <a
                                    href={resetLink}
                                    className="text-sm text-blue-600 hover:text-blue-700 break-all underline"
                                >
                                    {resetLink}
                                </a>
                            </div>
                        )}
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-800 font-medium">{error}</p>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* User Type Selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Account Type <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setUserType('user')}
                                className={`px-4 py-2 rounded-lg border-2 font-medium transition-colors ${userType === 'user'
                                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                                    }`}
                            >
                                User/Admin
                            </button>
                            <button
                                type="button"
                                onClick={() => setUserType('provider')}
                                className={`px-4 py-2 rounded-lg border-2 font-medium transition-colors ${userType === 'provider'
                                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                                    }`}
                            >
                                Provider
                            </button>
                        </div>
                    </div>

                    {/* Email Field */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                            Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isLoading}
                            className="w-full px-4 py-2 text-base rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors py-3 text-lg font-semibold rounded-lg text-white"
                    >
                        {isLoading ? 'Sending...' : 'Send Reset Link'}
                    </Button>
                </form>

                {/* Back to Login */}
                <div className="mt-8 text-center">
                    <p className="text-slate-600">
                        Remember your password?{' '}
                        <Link
                            href="/login"
                            className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
                        >
                            Back to Login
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
