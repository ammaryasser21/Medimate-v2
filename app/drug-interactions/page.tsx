import { DrugInteractionWorkspace } from '@/features/drug-interactions/drug-interaction-workspace';
import { createRouteMetadata } from '@/lib/config/metadata';

export const metadata = createRouteMetadata({
  title: 'Drug Interactions',
  description:
    'Screen a primary medication against companion drugs to identify potential clinical interactions before taking them together.',
  path: '/drug-interactions',
});

export default function DrugInteractionsPage() {
  return <DrugInteractionWorkspace />;
}
