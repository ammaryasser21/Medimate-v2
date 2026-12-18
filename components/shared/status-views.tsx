import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Card className="clinical-surface flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
        {icon}
      </div>
      <h3 className="font-heading text-base font-semibold text-foreground sm:text-lg">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onClear?: () => void;
}

export function ErrorState({
  title = 'We ran into a snag',
  message,
  onRetry,
  onClear,
}: ErrorStateProps) {
  return (
    <Card className="rounded-2xl border-clinical-critical/35 bg-clinical-critical-soft/75 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-clinical-critical">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-semibold text-clinical-critical sm:text-base">
              {title}
            </h3>
            <p className="mt-0.5 text-sm text-foreground/80">{message}</p>
          </div>
        </div>
        {(onRetry || onClear) && (
          <div className="flex shrink-0 gap-2">
            {onClear && (
              <Button variant="outline" size="sm" onClick={onClear}>
                Clear
              </Button>
            )}
            {onRetry && (
              <Button size="sm" onClick={onRetry} className="gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" />
                Try Again
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
