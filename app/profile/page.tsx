import { Suspense } from 'react';
import { ProfileWorkspace } from '@/features/profile/profile-workspace';
import { ProfilePageSkeleton } from '@/components/shared/clinical-skeletons';

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfilePageSkeleton />}>
      <ProfileWorkspace />
    </Suspense>
  );
}
