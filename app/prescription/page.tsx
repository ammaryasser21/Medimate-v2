import { Suspense } from 'react';
import { PrescriptionWorkspace } from '@/features/prescription/prescription-workspace';
import { PrescriptionSkeleton } from '@/components/shared/clinical-skeletons';
import { createRouteMetadata } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  title: 'Scan Prescription',
  description:
    'Upload a prescription photo to extract medication names, dosages, daily schedules, and safety warnings.',
  path: '/prescription',
});

export default function PrescriptionPage({
  searchParams,
}: {
  searchParams?: { sample?: string | string[] };
}) {
  const sampleParam = searchParams?.sample;
  const initialSampleMode = Array.isArray(sampleParam)
    ? sampleParam.includes('1')
    : sampleParam === '1';

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
          <PrescriptionSkeleton />
        </div>
      }
    >
      <PrescriptionWorkspace initialSampleMode={initialSampleMode} />
    </Suspense>
  );
}
