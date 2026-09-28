// Shared types across all mobile apps

export type UserRole = 'user' | 'admin' | 'provider' | 'helper';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
}

export interface AuthToken {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  duration: number;
  image_url?: string;
  is_active: boolean;
}

export interface ServiceRequest {
  id: string;
  user_id: string;
  service_id: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  start_date: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Package {
  id: string;
  name: string;
  description: string;
  price: number;
  billing_cycle: 'monthly' | 'quarterly' | 'annual';
  features: string[];
  is_active: boolean;
}

export interface Subscription {
  id: string;
  user_id: string;
  package_id: string;
  status: 'active' | 'paused' | 'cancelled' | 'expired';
  start_date: string;
  end_date?: string;
  created_at: string;
}

export interface ServicePerson {
  id: string;
  provider_id: string;
  first_name: string;
  last_name: string;
  contact_number: string;
  aadhar_number: string;
  photo_url?: string;
  service_types: string[];
  is_active: boolean;
  created_at: string;
}

export interface Provider {
  id: string;
  email: string;
  name: string;
  contact_person: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  is_active: boolean;
  is_approved: boolean;
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_method: string;
  transaction_id?: string;
  created_at: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
