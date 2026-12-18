import { LoginForm } from '@/features/auth/login-form';
import { createRouteMetadata } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  title: 'Sign In',
  description:
    'Sign in to your Medimate patient space to access saved prescriptions, lab reports, and bookmarked medicines.',
  path: '/login',
  isPrivate: true,
});

export default function LoginPage() {
  return <LoginForm />;
}
