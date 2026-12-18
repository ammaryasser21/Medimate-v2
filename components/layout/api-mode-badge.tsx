'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useApiMode } from '@/lib/api/api-mode';
import type { ApiModePreference } from '@/lib/config/env';
import { cn } from '@/lib/utils';
import { Check, Radio, Sparkles, Wifi } from 'lucide-react';

const MODE_OPTIONS: Array<{
  value: ApiModePreference;
  label: string;
  description: string;
}> = [
  {
    value: 'auto',
    label: 'Auto (Live + Demo Fallback)',
    description: 'Uses local backend when online, seamless mock data when offline',
  },
  {
    value: 'demo',
    label: 'Demo Mode (Offline Ready)',
    description: 'Instant simulated medical data for full frontend testing',
  },
  {
    value: 'live',
    label: 'Live Backend Only',
    description: 'Always sends requests to configured local API servers',
  },
];

export function ApiModeBadge() {
  const { preference, backendReachable, setPreference } = useApiMode();
  const usingDemo =
    preference === 'demo' || (preference === 'auto' && !backendReachable);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'h-8 gap-1.5 rounded-full px-2.5 text-xs font-medium',
            usingDemo
              ? 'border-clinical-caution/30 bg-clinical-caution-soft text-clinical-caution hover:bg-clinical-caution-soft/80'
              : 'border-clinical-safe/30 bg-clinical-safe-soft text-clinical-safe hover:bg-clinical-safe-soft/80'
          )}
          title="Switch between Demo Mode and Live Backend"
        >
          {usingDemo ? (
            <Sparkles className="h-3.5 w-3.5" />
          ) : (
            <Wifi className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {preference === 'demo'
              ? 'Demo Mode'
              : usingDemo
                ? 'Demo Fallback'
                : preference === 'live'
                  ? 'Live BE'
                  : 'Auto Sync'}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-2">
        <DropdownMenuLabel className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Radio className="h-3.5 w-3.5 text-primary" />
          Data Connection Mode
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {MODE_OPTIONS.map((opt) => (
          <DropdownMenuItem
            key={opt.value}
            onClick={() => setPreference(opt.value)}
            className="flex cursor-pointer items-start justify-between gap-2 rounded-lg p-2.5"
          >
            <div className="space-y-0.5">
              <div className="text-sm font-medium">{opt.label}</div>
              <div className="text-xs text-muted-foreground">
                {opt.description}
              </div>
            </div>
            {preference === opt.value && (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
