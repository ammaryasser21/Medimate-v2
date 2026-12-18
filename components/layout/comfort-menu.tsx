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
import { ComfortEyeIcon } from '@/components/icons/medical-icons';
import { useComfort } from '@/components/providers/comfort-provider';
import { RotateCcw } from 'lucide-react';

export function ComfortMenu() {
  const {
    comfortText,
    highContrast,
    reduceMotion,
    toggleComfortText,
    toggleHighContrast,
    toggleReduceMotion,
    resetComfort,
    activeCount,
  } = useComfort();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="relative h-9 gap-1.5 rounded-full px-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          aria-label="Patient visual comfort settings"
        >
          <ComfortEyeIcon size={18} className="text-primary" />
          <span className="hidden text-xs font-medium xl:inline">Comfort</span>
          {activeCount > 0 && (
            <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 max-w-[calc(100vw-2rem)] p-3">
        <div className="flex items-center justify-between">
          <DropdownMenuLabel className="p-0 text-sm font-semibold">
            Patient Comfort Mode
          </DropdownMenuLabel>
          {activeCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-muted-foreground"
              onClick={resetComfort}
            >
              <RotateCcw className="mr-1 h-3 w-3" />
              Reset
            </Button>
          )}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Adjust readability and motion for calmer viewing.
        </p>
        <DropdownMenuSeparator className="my-3" />
        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium">Larger Reading Text</div>
              <div className="text-xs text-muted-foreground">
                Increases text clarity across pages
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
              <div className="text-sm font-medium">High Contrast</div>
              <div className="text-xs text-muted-foreground">
                Sharper borders and clinical labels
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
              <div className="text-sm font-medium">Reduce Motion</div>
              <div className="text-xs text-muted-foreground">
                Minimizes transitions and animations
              </div>
            </div>
            <Switch
              checked={reduceMotion}
              onCheckedChange={toggleReduceMotion}
              aria-label="Toggle reduced motion"
            />
          </label>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
