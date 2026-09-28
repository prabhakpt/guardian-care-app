'use client';

import { useState } from 'react';
import Header from '@/components/layout/Header';

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        contact_number: '',
        additional_details: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<{
        type: 'success' | 'error' | null;
        message: string;
    }>({
        type: null,
        message: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus({ type: null, message: '' });

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                setSubmitStatus({
                    type: 'success',
                    message: 'Thank you for contacting us! We will get back to you soon.',
                });
                // Reset form
                setFormData({
                    name: '',
                    email: '',
                    contact_number: '',
                    additional_details: '',
                });
            } else {
                setSubmitStatus({
                    type: 'error',
                    message: data.details ? `Error: ${data.details}` : (data.error || 'Failed to submit contact form. Please try again.'),
                });
            }
        } catch (error) {
            setSubmitStatus({
                type: 'error',
                message: 'An error occurred. Please try again later.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <Header />

            <main className="container mx-auto px-4 py-12">
                {/* Hero Section */}
                <div className="max-w-3xl mx-auto text-center mb-12">
                    <h1 className="text-5xl font-bold text-slate-900 mb-6">Contact Us</h1>
                    <p className="text-xl text-slate-700 leading-relaxed">
                        Have questions or need assistance? We're here to help! Fill out the form below and our team will get back to you shortly.
                    </p>
                </div>

                {/* Contact Form */}
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Name Field */}
                            <div>
                                <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                                    placeholder="Enter your full name"
                                />
                            </div>

                            {/* Email Field */}
                            <div>
                                <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Email <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                                    placeholder="Enter your email address"
                                />
                            </div>

                            {/* Contact Number Field */}
                            <div>
                                <label htmlFor="contact_number" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Contact Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    id="contact_number"
                                    name="contact_number"
                                    value={formData.contact_number}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                                    placeholder="Enter your contact number"
                                />
                            </div>

                            {/* Additional Details Field */}
                            <div>
                                <label htmlFor="additional_details" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Additional Details
                                </label>
                                <textarea
                                    id="additional_details"
                                    name="additional_details"
                                    value={formData.additional_details}
                                    onChange={handleChange}
                                    rows={5}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-none"
                                    placeholder="Tell us more about your inquiry or how we can help you..."
                                />
                            </div>

                            {/* Submit Status Message */}
                            {submitStatus.type && (
                                <div
                                    className={`p-4 rounded-lg ${submitStatus.type === 'success'
                                        ? 'bg-green-50 border-l-4 border-green-500 text-green-800'
                                        : 'bg-red-50 border-l-4 border-red-500 text-red-800'
                                        }`}
                                >
                                    <p className="font-medium">{submitStatus.message}</p>
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full py-3 px-6 rounded-lg font-bold text-white transition-colors ${isSubmitting
                                    ? 'bg-blue-400 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        Submitting...
                                    </span>
                                ) : (
                                    'Submit'
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Contact Info */}
                    <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="text-3xl">📞</div>
                                <h3 className="text-lg font-bold text-slate-900">Phone</h3>
                            </div>
                            <p className="text-slate-700">+020 78798798</p>
                            <p className="text-sm text-slate-500 mt-1">Available 24/7</p>
                        </div>

                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="text-3xl">📧</div>
                                <h3 className="text-lg font-bold text-slate-900">Email</h3>
                            </div>
                            <p className="text-slate-700">support@goldenages.com</p>
                            <p className="text-sm text-slate-500 mt-1">We respond within 24 hours</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
