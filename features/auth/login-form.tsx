'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { AuthShell } from '@/features/auth/auth-shell';
import { loginSchema } from '@/lib/validations';
import { useAuth } from '@/lib/auth';
import { alerts, AlertService } from '@/lib/alerts';
import { Eye, EyeOff, Loader2, Lock, Mail, Sparkles } from 'lucide-react';

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login, loginDemo, isLoading } = useAuth();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      });
      alerts.auth.loginSuccess();
      router.push('/profile');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Invalid credentials. Please check your email and password.';
      alerts.auth.loginError(msg);
    }
  };

  const handleDemoLogin = async () => {
    try {
      await loginDemo();
      AlertService.success(
        'Signed in as Sarah Mitchell (Demo Patient). You can now test saved history, favorites, and PDF reports!'
      );
      router.push('/profile');
    } catch {
      AlertService.error('Could not start demo patient session.');
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your personal health record, saved scans, and favorite medicines."
      panelTitle="Your calm healthcare companion"
      panelSubtitle="Keep all your prescriptions, blood test summaries, and medication safety notes organized in one peaceful workspace."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      className="h-10 rounded-xl pl-9"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="h-10 rounded-xl pl-9 pr-10"
                      {...field}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-8 w-8 rounded-lg text-muted-foreground"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="rememberMe"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center space-x-2 space-y-0 pt-1">
                <FormControl>
                  <Checkbox
                    checked={Boolean(field.value)}
                    onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                  />
                </FormControl>
                <FormLabel className="cursor-pointer text-sm font-normal text-muted-foreground">
                  Keep me signed in on this device
                </FormLabel>
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="lg"
            className="w-full rounded-xl"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
        </form>
      </Form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2.5 text-muted-foreground">
            Testing without local backend?
          </span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full gap-2 rounded-xl border-primary/30 bg-primary-soft/50 text-primary hover:bg-primary-soft"
        onClick={handleDemoLogin}
        disabled={isLoading}
      >
        <Sparkles className="h-4 w-4" />
        Continue with Demo Patient Account
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        New to Medimate?{' '}
        <Link
          href="/register"
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
