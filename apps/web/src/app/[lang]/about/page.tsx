'use client';

import Header from '@/components/layout/Header';
import Image from 'next/image';

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            <Header />

            <main className="container mx-auto px-4 py-12">
                {/* Hero Section */}
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <h1 className="text-5xl font-bold text-slate-900 mb-6">About Golden Ages</h1>
                    <p className="text-xl text-slate-700 leading-relaxed">
                        Dedicated to providing exceptional care and support for our elderly community with compassion, dignity, and professionalism.
                    </p>
                </div>

                {/* Mission Section */}
                <div className="bg-white rounded-lg shadow-lg p-8 mb-8 max-w-4xl mx-auto">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="text-4xl">🎯</div>
                        <h2 className="text-3xl font-bold text-slate-900">Our Mission</h2>
                    </div>
                    <p className="text-lg text-slate-700 leading-relaxed">
                        At Golden Ages, we are committed to enhancing the quality of life for elderly individuals by providing personalized care services,
                        promoting independence, and ensuring safety and comfort in a supportive environment.
                    </p>
                </div>

                {/* Values Grid */}
                <div className="max-w-6xl mx-auto mb-12">
                    <h2 className="text-3xl font-bold text-slate-900 text-center mb-8">Our Core Values</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Compassion */}
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200 hover:shadow-lg transition-shadow">
                            <div className="text-5xl mb-4">❤️</div>
                            <h3 className="text-xl font-bold text-blue-900 mb-3">Compassion</h3>
                            <p className="text-blue-800">
                                We treat every individual with kindness, empathy, and respect, understanding their unique needs and preferences.
                            </p>
                        </div>

                        {/* Excellence */}
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg border border-purple-200 hover:shadow-lg transition-shadow">
                            <div className="text-5xl mb-4">⭐</div>
                            <h3 className="text-xl font-bold text-purple-900 mb-3">Excellence</h3>
                            <p className="text-purple-800">
                                We strive for the highest standards of care, continuously improving our services through training and innovation.
                            </p>
                        </div>

                        {/* Trust */}
                        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200 hover:shadow-lg transition-shadow">
                            <div className="text-5xl mb-4">🤝</div>
                            <h3 className="text-xl font-bold text-green-900 mb-3">Trust</h3>
                            <p className="text-green-800">
                                We build lasting relationships based on reliability, transparency, and consistent delivery of quality care.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Services Overview */}
                <div className="bg-white rounded-lg shadow-lg p-8 mb-8 max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold text-slate-900 mb-6">What We Offer</h2>
                    <div className="space-y-4">
                        <div className="flex items-start gap-4">
                            <span className="text-2xl">🏥</span>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900">Medical Care Services</h3>
                                <p className="text-slate-700">Professional healthcare support including medication management, health monitoring, and coordination with medical professionals.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <span className="text-2xl">🏠</span>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900">Home Care Assistance</h3>
                                <p className="text-slate-700">Daily living support including meal preparation, housekeeping, personal care, and companionship.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <span className="text-2xl">🚨</span>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900">Emergency Support</h3>
                                <p className="text-slate-700">24/7 emergency response and support to ensure safety and peace of mind for families.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Team Section */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 text-white max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold mb-6">Our Team</h2>
                    <p className="text-lg text-blue-50 leading-relaxed mb-4">
                        Our team consists of experienced healthcare professionals, compassionate caregivers, and dedicated support staff who are passionate about elderly care.
                        Each member undergoes rigorous training and background checks to ensure the highest standards of care and safety.
                    </p>
                    <p className="text-lg text-blue-50 leading-relaxed">
                        We believe in continuous professional development and regularly update our skills to provide the best possible care using the latest techniques and approaches.
                    </p>
                </div>

                {/* CTA Section */}
                <div className="mt-12 text-center max-w-2xl mx-auto">
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">Get to Know Us Better</h2>
                    <p className="text-slate-700 mb-6">
                        Have questions or want to learn more about our services? We'd love to hear from you!
                    </p>
                    <a
                        href="/contact"
                        className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
                    >
                        Contact Us
                    </a>
                </div>
            </main>
        </div>
    );
}
