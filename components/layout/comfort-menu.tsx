'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { useComfort } from '@/components/providers/comfort-provider';
import { RotateCcw } from 'lucide-react';

export function ComfortControlsList() {
  const {
    comfortText,
    highContrast,
    reduceMotion,
    toggleComfortText,
    toggleHighContrast,
    toggleReduceMotion,
  } = useComfort();

  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <div>
          <div className="text-[14px] font-medium text-foreground">
            Larger reading text
          </div>
          <div className="text-[13px] text-muted-foreground">
            Scales typography across pages
          </div>
        </div>
        <Switch
          checked={comfortText}
          onCheckedChange={toggleComfortText}
          aria-label="Toggle larger reading text"
        />
      </label>

      <label className="flex cursor-pointer items-center justify-between gap-3">
        <div>
          <div className="text-[14px] font-medium text-foreground">
            High contrast
          </div>
          <div className="text-[13px] text-muted-foreground">
            Stronger borders and clinical labels
          </div>
        </div>
        <Switch
          checked={highContrast}
          onCheckedChange={toggleHighContrast}
          aria-label="Toggle high contrast mode"
        />
      </label>

      <label className="flex cursor-pointer items-center justify-between gap-3">
        <div>
          <div className="text-[14px] font-medium text-foreground">
            Reduce motion
          </div>
          <div className="text-[13px] text-muted-foreground">
            Disables transitions and animations
          </div>
        </div>
        <Switch
          checked={reduceMotion}
          onCheckedChange={toggleReduceMotion}
          aria-label="Toggle reduced motion"
        />
      </label>
    </div>
  );
}

export function ComfortMenu() {
  const { resetComfort, activeCount } = useComfort();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="hidden h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[13px] font-medium text-foreground hover:bg-secondary md:inline-flex"
          aria-label="Patient visual comfort settings"
        >
          <span className="font-semibold text-primary" aria-hidden="true">
            Aa
          </span>
          <span>Comfort</span>
          {activeCount > 0 && (
            <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-3.5">
        <div className="flex items-center justify-between">
          <DropdownMenuLabel className="p-0 text-[14px] font-semibold">
            Reading comfort
          </DropdownMenuLabel>
          {activeCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-[13px] text-muted-foreground"
              onClick={resetComfort}
            >
              <RotateCcw className="mr-1 h-3 w-3" />
              Reset
            </Button>
          )}
        </div>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Adjust text size, contrast and motion.
        </p>
        <DropdownMenuSeparator className="my-3" />
        <ComfortControlsList />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
