import { Metadata } from 'next';
import RegistrationForm from '@/components/auth/RegistrationForm';

export const metadata: Metadata = {
  title: 'Register - Golden Ages',
  description: 'Create your Golden Ages account to get started with elderly care services',
};

export default function RegisterPage() {
  return (
    <main>
      <RegistrationForm />
    </main>
  );
}
