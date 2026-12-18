'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { profileSchema } from '@/lib/validations';
import type { PatientUser } from '@/lib/types/medical';
import { Loader2 } from 'lucide-react';

type ProfileFormValues = z.infer<typeof profileSchema>;

interface PersonalInfoTabProps {
  user: PatientUser;
  isEditing: boolean;
  isSaving: boolean;
  onCancelEdit: () => void;
  onStartEdit: () => void;
  onSubmit: (values: ProfileFormValues) => Promise<void>;
}

export function PersonalInfoTab({
  user,
  isEditing,
  isSaving,
  onCancelEdit,
  onStartEdit,
  onSubmit,
}: PersonalInfoTabProps) {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: user.username || '',
      email: user.email || '',
      bio: user.bio || '',
    },
  });

  useEffect(() => {
    form.reset({
      username: user.username || '',
      email: user.email || '',
      bio: user.bio || '',
    });
  }, [user.username, user.email, user.bio, form]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-heading text-lg font-semibold">
            Personal Details
          </h3>
          <p className="text-sm text-muted-foreground">
            Used on your exported patient health summary reports.
          </p>
        </div>
        {!isEditing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={onStartEdit}
          >
            Edit Info
          </Button>
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input
                      disabled={!isEditing}
                      className="h-10 rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      disabled={!isEditing}
                      className="h-10 rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <div className="text-sm font-medium leading-none">Gender</div>
              <Input
                value={user.gender || 'Not specified'}
                disabled
                className="h-10 rounded-xl bg-muted/50"
              />
            </div>

            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => {
                const charCount = (field.value || '').length;
                return (
                  <FormItem className="sm:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel>Bio (Optional)</FormLabel>
                      <span className="text-xs text-muted-foreground">
                        {charCount}/500
                      </span>
                    </div>
                    <FormControl>
                      <Textarea
                        placeholder={
                          isEditing
                            ? 'Share a short bio or health notes (max 500 characters)...'
                            : 'No bio added yet.'
                        }
                        maxLength={500}
                        rows={4}
                        disabled={!isEditing}
                        className="resize-none rounded-xl"
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          </div>

          {isEditing && (
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                type="submit"
                className="rounded-full px-6"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  form.reset();
                  onCancelEdit();
                }}
              >
                Cancel
              </Button>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
