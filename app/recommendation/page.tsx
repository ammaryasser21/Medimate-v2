import { Suspense } from 'react';
import { MedicineGuideWorkspace } from '@/features/medicine-guide/medicine-guide-workspace';
import { MedicineCatalogSkeleton } from '@/components/shared/clinical-skeletons';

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
