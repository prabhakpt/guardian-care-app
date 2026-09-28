import { Metadata } from 'next';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = {
    title: 'User Login - Golden Ages',
    description: 'Sign in to your Golden Ages account',
};

export default function UserLoginPage() {
    return (
        <main>
            <LoginForm userType="user" />
        </main>
    );
}
