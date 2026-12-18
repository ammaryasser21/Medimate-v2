'use client';

import { useApiMode } from '@/lib/api/api-mode';
import { cn } from '@/lib/utils';

interface SampleDataChipProps {
  className?: string;
}

/**
 * Small persistent indicator shown once on tool pages whenever Medimate is
 * serving sample data instead of a live backend.
 */
export function SampleDataChip({ className }: SampleDataChipProps) {
  const usingDemo = useApiMode((s) =>
    s.preference === 'demo' || (s.preference === 'auto' && !s.backendReachable)
  );

  if (!usingDemo) return null;

  return (
    <span
      role="status"
      className={cn(
        'inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-1 text-[13px] font-medium leading-none text-secondary-foreground',
        className
      )}
    >
      Sample data
    </span>
  );
}
