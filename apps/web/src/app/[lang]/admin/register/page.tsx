import { Metadata } from 'next';
import AdminRegistrationForm from '@/components/auth/AdminRegistrationForm';

export const metadata: Metadata = {
  title: 'Admin Registration - Golden Ages',
  description: 'Register as an administrator for Golden Ages elderly care services',
};

export default function AdminRegisterPage() {
  return (
    <main>
      <AdminRegistrationForm />
    </main>
  );
}
