import { Suspense } from 'react';
import { ProfileWorkspace } from '@/features/profile/profile-workspace';
import { ProfilePageSkeleton } from '@/components/shared/clinical-skeletons';
import { createRouteMetadata } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  title: 'My Health',
  description:
    'Review your saved prescriptions, lab reports, bookmarked medicines, and reading comfort preferences.',
  path: '/profile',
  isPrivate: true,
});

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfilePageSkeleton />}>
      <ProfileWorkspace />
    </Suspense>
  );
}
