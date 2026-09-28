import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiClient } from '../services/api';

interface User {
    id: string;
    email: string;
    name?: string;
    role: string;
    phone?: string;
    avatar_url?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string, role?: string) => Promise<void>;
    register: (data: any, role?: string) => Promise<any>;
    logout: () => Promise<void>;
    updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const token = await SecureStore.getItemAsync('token');
            const userData = await SecureStore.getItemAsync('user');

            if (token && userData) {
                setUser(JSON.parse(userData));
                apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            }
        } catch (error) {
            console.error('Error loading user:', error);
        } finally {
            setLoading(false);
        }
    };

    const login = async (email: string, password: string, role: string = 'user') => {
        try {
            const endpoint = role === 'admin'
                ? '/auth/admin/login'
                : role === 'provider'
                    ? '/auth/provider/login'
                    : '/auth/login';

            const response = await apiClient.post(endpoint, {
                email_or_phone: email,
                password,
            });

            // Backend returns 'access_token', but we'll handle both formats
            const token = response.data.access_token || response.data.token;
            const userData = response.data.user;

            if (!token || !userData) {
                throw new Error('Invalid response from server');
            }

            await SecureStore.setItemAsync('token', token);
            await SecureStore.setItemAsync('user', JSON.stringify(userData));

            apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            setUser(userData);
        } catch (error: any) {
            console.error('Login error:', error);
            throw new Error(error.response?.data?.message || error.message || 'Login failed');
        }
    };

    const register = async (data: any, role: string = 'user') => {
        try {
            const endpoint = role === 'provider'
                ? '/auth/provider/register'
                : '/auth/register';

            const response = await apiClient.post(endpoint, {
                ...data,
                role: role,
            });

            // Registration successful but user is not logged in
            // They need admin approval before they can login
            return response.data; // Contains user data and message
        } catch (error: any) {
            console.error('Registration error:', error);
            throw new Error(error.response?.data?.message || error.message || 'Registration failed');
        }
    };

    const logout = async () => {
        try {
            await SecureStore.deleteItemAsync('token');
            await SecureStore.deleteItemAsync('user');
            delete apiClient.defaults.headers.common['Authorization'];
            setUser(null);
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    const updateUser = (data: Partial<User>) => {
        if (user) {
            const updatedUser = { ...user, ...data };
            setUser(updatedUser);
            SecureStore.setItemAsync('user', JSON.stringify(updatedUser));
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
