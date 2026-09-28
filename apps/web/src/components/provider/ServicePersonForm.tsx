'use client';

import { useState, useRef, ChangeEvent, FormEvent } from 'react';
import Image from 'next/image';

interface ServicePersonFormProps {
    providerId: string;
    onSuccess: () => void;
    onCancel: () => void;
}

interface FormData {
    first_name: string;
    last_name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    contact_number: string;
    aadhar_number: string;
    photo_url: string;
    service_types: string[];
}

const AVAILABLE_SERVICE_TYPES = [
    'Daily Helper',
    'Medical Assistance',
    'Physiotherapy',
    'Consultation',
    'Emergency Support',
    'Cleaning',
    'Cooking'
];

export default function ServicePersonForm({
    providerId,
    onSuccess,
    onCancel,
}: ServicePersonFormProps) {
    const [formData, setFormData] = useState<FormData>({
        first_name: '',
        last_name: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        contact_number: '',
        aadhar_number: '',
        photo_url: '',
        service_types: [],
    });

    const [photoPreview, setPhotoPreview] = useState<string>('');
    const [isUploading, setIsUploading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [showCamera, setShowCamera] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const handleInputChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setError('');
    };

    const handleServiceTypeChange = (type: string) => {
        setFormData((prev) => {
            const currentTypes = prev.service_types;
            if (currentTypes.includes(type)) {
                return { ...prev, service_types: currentTypes.filter((t) => t !== type) };
            } else {
                return { ...prev, service_types: [...currentTypes, type] };
            }
        });
    };

    const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            setError('Invalid file type. Only JPEG, PNG, and WebP are allowed');
            return;
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            setError('File size exceeds 5MB limit');
            return;
        }

        await uploadPhoto(file);
    };

    const uploadPhoto = async (file: File) => {
        setIsUploading(true);
        setError('');

        try {
            const formDataUpload = new FormData();
            formDataUpload.append('photo', file);

            const response = await fetch('/api/provider/upload-photo', {
                method: 'POST',
                headers: {
                    'x-provider-id': providerId,
                },
                body: formDataUpload,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to upload photo');
            }

            setFormData((prev) => ({ ...prev, photo_url: data.photo_url }));
            setPhotoPreview(data.photo_url);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to upload photo');
        } finally {
            setIsUploading(false);
        }
    };

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user' },
            });

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setShowCamera(true);
            }
        } catch (err) {
            setError('Failed to access camera. Please check permissions.');
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        setShowCamera(false);
    };

    const capturePhoto = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (!context) return;

        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw video frame to canvas
        context.drawImage(video, 0, 0);

        // Convert canvas to blob
        canvas.toBlob(async (blob) => {
            if (!blob) return;

            const file = new File([blob], `selfie_${Date.now()}.jpg`, {
                type: 'image/jpeg',
            });

            await uploadPhoto(file);
            stopCamera();
        }, 'image/jpeg', 0.9);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        // Validate required fields
        if (
            !formData.first_name ||
            !formData.last_name ||
            !formData.address ||
            !formData.city ||
            !formData.state ||
            !formData.pincode ||
            !formData.contact_number ||
            !formData.aadhar_number
        ) {
            setError('Please fill in all required fields');
            return;
        }

        // Validate contact number
        if (!/^\d{10}$/.test(formData.contact_number)) {
            setError('Contact number must be 10 digits');
            return;
        }

        // Validate Aadhar number
        if (!/^\d{12}$/.test(formData.aadhar_number)) {
            setError('Aadhar number must be 12 digits');
            return;
        }

        // Validate pincode
        if (!/^\d{6}$/.test(formData.pincode)) {
            setError('Pincode must be 6 digits');
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/provider/service-persons', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-provider-id': providerId,
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to add service person');
            }

            onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to add service person');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Add Service Person / Helper
            </h2>

            {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label
                            htmlFor="first_name"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            First Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="first_name"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="last_name"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Last Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="last_name"
                            name="last_name"
                            value={formData.last_name}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                    </div>
                </div>

                {/* Service Types */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Service Types <span className="text-gray-500">(Select all that apply)</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3 p-4 border border-gray-300 rounded-lg bg-gray-50">
                        {AVAILABLE_SERVICE_TYPES.map((type) => (
                            <label key={type} className="flex items-center space-x-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.service_types.includes(type)}
                                    onChange={() => handleServiceTypeChange(type)}
                                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <span className="text-gray-700">{type}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Address */}
                <div>
                    <label
                        htmlFor="address"
                        className="block text-sm font-medium text-gray-700 mb-2"
                    >
                        Address <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        required
                    />
                </div>

                {/* City, State, Pincode */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label
                            htmlFor="city"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            City <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="city"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="state"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            State <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="state"
                            name="state"
                            value={formData.state}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="pincode"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Pincode <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="pincode"
                            name="pincode"
                            value={formData.pincode}
                            onChange={handleInputChange}
                            placeholder="6 digits"
                            maxLength={6}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                    </div>
                </div>

                {/* Contact and Aadhar */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label
                            htmlFor="contact_number"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Contact Number <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="tel"
                            id="contact_number"
                            name="contact_number"
                            value={formData.contact_number}
                            onChange={handleInputChange}
                            placeholder="10 digits"
                            maxLength={10}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="aadhar_number"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Aadhar Number <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="aadhar_number"
                            name="aadhar_number"
                            value={formData.aadhar_number}
                            onChange={handleInputChange}
                            placeholder="12 digits"
                            maxLength={12}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            required
                        />
                    </div>
                </div>

                {/* Photo Upload */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Photo
                    </label>

                    {photoPreview ? (
                        <div className="mb-4">
                            <div className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-gray-300">
                                <Image
                                    src={photoPreview}
                                    alt="Preview"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setPhotoPreview('');
                                    setFormData((prev) => ({ ...prev, photo_url: '' }));
                                }}
                                className="mt-2 text-sm text-red-600 hover:text-red-700"
                            >
                                Remove Photo
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {!showCamera ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isUploading}
                                        className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                                    >
                                        {isUploading ? 'Uploading...' : '📁 Upload Photo'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={startCamera}
                                        disabled={isUploading}
                                        className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                                    >
                                        📷 Take Selfie
                                    </button>
                                </>
                            ) : (
                                <div className="space-y-3">
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        className="w-full rounded-lg border-2 border-gray-300"
                                    />
                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={capturePhoto}
                                            disabled={isUploading}
                                            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 font-medium"
                                        >
                                            {isUploading ? 'Uploading...' : '📸 Capture'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={stopCamera}
                                            className="flex-1 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </div>
                    )}
                </div>

                {/* Hidden canvas for camera capture */}
                <canvas ref={canvasRef} className="hidden" />

                {/* Form Actions */}
                <div className="flex gap-4 pt-4 border-t">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting || isUploading}
                        className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                    >
                        {isSubmitting ? 'Adding...' : 'Add Service Person'}
                    </button>
                </div>
            </form>
        </div>
    );
}
