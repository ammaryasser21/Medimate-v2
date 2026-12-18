import { Suspense } from 'react';
import { MedicineGuideWorkspace } from '@/features/medicine-guide/medicine-guide-workspace';
import { MedicineCatalogSkeleton } from '@/components/shared/clinical-skeletons';
import { createRouteMetadata } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  title: 'Medicine Guide',
  description:
    'Search structured medication references covering drug classes, therapeutic uses, and common side effects.',
  path: '/recommendation',
});

export default function RecommendationPage() {
  return (
    <Suspense
      fallback={
        <div className="container max-w-6xl py-8">
          <MedicineCatalogSkeleton />
        </div>
      }
    >
      <MedicineGuideWorkspace />
    </Suspense>
  );
}
