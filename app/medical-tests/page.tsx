import { MedicalTestsWorkspace } from '@/features/medical-tests/medical-tests-workspace';
import { createRouteMetadata } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  title: 'Medical Tests',
  description:
    'Compare lab report biomarkers against normal reference ranges and highlight high, low, or critical values.',
  path: '/medical-tests',
});

export default function MedicalTestsPage() {
  return <MedicalTestsWorkspace />;
}
