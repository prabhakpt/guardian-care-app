// API Constants
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER: 'user',
  REFRESH_TOKEN: 'refreshToken',
};

// Auth Endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  SESSION: '/auth/session',
  LOGOUT: '/auth/logout',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
};

// User Endpoints
export const USER_ENDPOINTS = {
  PROFILE: '/user/profile',
  UPDATE_PROFILE: '/user/profile',
  CHANGE_PASSWORD: '/user/change-password',
};

// Service Endpoints
export const SERVICE_ENDPOINTS = {
  LIST: '/services',
  GET: (id: string) => `/services/${id}`,
};

// Service Request Endpoints
export const SERVICE_REQUEST_ENDPOINTS = {
  CREATE: '/service-requests',
  LIST: '/service-requests',
  GET: (id: string) => `/service-requests/${id}`,
  UPDATE: (id: string) => `/service-requests/${id}`,
};

// Package Endpoints
export const PACKAGE_ENDPOINTS = {
  LIST: '/packages',
  GET: (id: string) => `/packages/${id}`,
};

// Subscription Endpoints
export const SUBSCRIPTION_ENDPOINTS = {
  CREATE: '/subscriptions',
  LIST: '/subscriptions',
  GET: (id: string) => `/subscriptions/${id}`,
  CANCEL: (id: string) => `/subscriptions/${id}/cancel`,
};

// Provider Endpoints
export const PROVIDER_ENDPOINTS = {
  LOGIN: '/provider/login',
  REGISTER: '/provider/register',
  DASHBOARD: '/provider/dashboard',
  SERVICE_PERSONS: '/provider/service-persons',
  ADD_SERVICE_PERSON: '/provider/service-persons',
  UPDATE_SERVICE_PERSON: (id: string) => `/provider/service-persons/${id}`,
  DELETE_SERVICE_PERSON: (id: string) => `/provider/service-persons/${id}`,
};

// Admin Endpoints
export const ADMIN_ENDPOINTS = {
  USERS: '/admin/users',
  REVIEW_USER: '/admin/users/review',
  PROVIDERS: '/admin/providers',
  APPROVE_PROVIDER: '/admin/providers/approve',
  REJECT_PROVIDER: '/admin/providers/reject',
  SERVICES: '/admin/services',
  SERVICE_REQUESTS: '/admin/service-requests',
};

// Helper Endpoints
export const HELPER_ENDPOINTS = {
  PROFILE: '/helper/profile',
  UPDATE_PROFILE: '/helper/profile',
  AVAILABILITY: '/helper/availability',
  ASSIGNMENTS: '/helper/assignments',
  COMPLETE_SERVICE: (id: string) => `/helper/assignments/${id}/complete`,
};

// Payment Endpoints
export const PAYMENT_ENDPOINTS = {
  PROCESS: '/payments/process',
  CONFIRM: '/payments/confirm',
  HISTORY: '/payments/history',
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  AUTH_FAILED: 'Authentication failed. Please try again.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  USER_NOT_FOUND: 'User not found.',
  ACCOUNT_INACTIVE: 'Your account is inactive. Please contact support.',
  SERVER_ERROR: 'Server error. Please try again later.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  REGISTER_SUCCESS: 'Registration successful! Please wait for admin approval.',
  PASSWORD_RESET_SENT: 'Password reset link has been sent to your email.',
  PASSWORD_CHANGED: 'Password changed successfully.',
  PROFILE_UPDATED: 'Profile updated successfully.',
};
