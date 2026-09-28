import { Metadata } from 'next';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = {
    title: 'Admin Login - Golden Ages',
    description: 'Sign in to your admin account',
};

export default function AdminLoginPage() {
    return (
        <main>
            <LoginForm userType="admin" />
        </main>
    );
}
