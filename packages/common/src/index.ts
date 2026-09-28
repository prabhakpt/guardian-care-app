// Shared types and utilities

export type UserRole = 'user' | 'admin';

export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'pending';

export type PaymentStatus = 'initiated' | 'succeeded' | 'failed' | 'refunded';

export type ServiceRequestStatus = 'requested' | 'in_progress' | 'completed' | 'cancelled';

export interface UserPreferences {
  mobility?: string;
  allergies?: string[];
  caretaker_preferences?: string;
  emergency_contact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface PackageIncludes {
  service_ids?: string[];
  descriptions?: string[];
}

// Authentication & Registration Types

export interface RegisterRequestPayload {
  email: string;
  password: string;
  password_confirm: string;
  name: string;
  phone?: string;
}

export interface RegisterResponsePayload {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    created_at: string;
  };
  errors?: Record<string, string>;
}

export interface LoginRequestPayload {
  email_or_phone: string;
  password: string;
}

export interface LoginResponsePayload {
  success: boolean;
  message: string;
  token?: string;
  refresh_token?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
  errors?: Record<string, string>;
}

export interface AdminRegistrationRequestPayload {
  email: string;
  password: string;
  password_confirm: string;
  name: string;
  phone?: string;
  admin_code: string;
  organization_name?: string;
  designation?: string;
}

export interface AdminRegistrationResponsePayload {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    is_active: boolean;
    created_at: string;
  };
  errors?: Record<string, string>;
}

// Validation errors type
export type ValidationErrors = Record<string, string>;

