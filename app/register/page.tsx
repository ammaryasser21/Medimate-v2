import { RegisterForm } from '@/features/auth/register-form';
import { createRouteMetadata } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  title: 'Create Account',
  description:
    'Create a Medimate patient account to save scanned prescriptions, medical test summaries, and bookmarked medications.',
  path: '/register',
  isPrivate: true,
});

export default function RegisterPage() {
  return <RegisterForm />;
}
