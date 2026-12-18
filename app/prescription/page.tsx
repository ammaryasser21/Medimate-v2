import { Suspense } from 'react';
import { PrescriptionWorkspace } from '@/features/prescription/prescription-workspace';
import { PrescriptionSkeleton } from '@/components/shared/clinical-skeletons';

export default function PrescriptionPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
          <PrescriptionSkeleton />
        </div>
      }
    >
      <PrescriptionWorkspace />
    </Suspense>
  );
}
