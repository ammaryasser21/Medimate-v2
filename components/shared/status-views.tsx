import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start justify-center rounded-2xl border border-border bg-card px-6 py-8 text-left">
      <h3 className="font-heading text-[16px] font-semibold text-foreground">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-[14px] leading-[1.6] text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onClear?: () => void;
}

export function ErrorState({
  title = 'Request could not be completed',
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
            <h3 className="font-heading text-[15px] font-semibold text-clinical-critical">
              {title}
            </h3>
            <p className="mt-0.5 text-[14px] text-foreground/85">{message}</p>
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
