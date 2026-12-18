'use client';

import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useComfort } from '@/components/providers/comfort-provider';
import { cn } from '@/lib/utils';
import { LogOut, Monitor, Moon, Sun } from 'lucide-react';

interface SettingsTabProps {
  onLogout: () => void;
}

export function SettingsTab({ onLogout }: SettingsTabProps) {
  const { theme, setTheme } = useTheme();
  const {
    comfortText,
    highContrast,
    reduceMotion,
    toggleComfortText,
    toggleHighContrast,
    toggleReduceMotion,
  } = useComfort();

  return (
    <div className="space-y-8">
      {/* Theme Selection */}
      <div className="space-y-3">
        <div>
          <h3 className="font-heading text-lg font-semibold">Appearance</h3>
          <p className="text-sm text-muted-foreground">
            Choose warm daylight ivory or low-glare slate night mode.
          </p>
        </div>
        <div className="grid max-w-md grid-cols-3 gap-2 sm:gap-2.5">
          {[
            { value: 'light', label: 'Light', icon: Sun },
            { value: 'dark', label: 'Dark', icon: Moon },
            { value: 'system', label: 'System', icon: Monitor },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTheme(opt.value)}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-xs font-medium transition-all sm:gap-2 sm:p-4 sm:text-sm',
                  active
                    ? 'border-primary bg-primary-soft text-primary shadow-sm'
                    : 'border-border bg-background hover:bg-secondary'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Patient Comfort Accessibility */}
      <div className="space-y-3 border-t border-border/70 pt-6">
        <div>
          <h3 className="font-heading text-lg font-semibold">
            Patient Comfort Accessibility
          </h3>
          <p className="text-sm text-muted-foreground">
            Tailor reading size and visual contrast to reduce eye strain.
          </p>
        </div>

        <div className="max-w-lg space-y-3">
          {[
            {
              title: 'Larger Reading Text',
              desc: 'Scales body and label typography for comfortable reading.',
              checked: comfortText,
              onToggle: toggleComfortText,
            },
            {
              title: 'High Contrast Mode',
              desc: 'Deepens borders and secondary text contrast.',
              checked: highContrast,
              onToggle: toggleHighContrast,
            },
            {
              title: 'Reduce Motion',
              desc: 'Disables gentle entrance animations and smooth transitions.',
              checked: reduceMotion,
              onToggle: toggleReduceMotion,
            },
          ].map((item) => (
            <label
              key={item.title}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-border/80 bg-background/60 p-4"
            >
              <div>
                <div className="text-sm font-semibold">{item.title}</div>
                <div className="text-xs text-muted-foreground">{item.desc}</div>
              </div>
              <Switch
                checked={item.checked}
                onCheckedChange={item.onToggle}
                aria-label={item.title}
              />
            </label>
          ))}
        </div>
      </div>

      {/* Account Actions */}
      <div className="border-t border-border/70 pt-6">
        <Button
          type="button"
          variant="outline"
          className="gap-2 rounded-full border-clinical-critical/35 text-clinical-critical hover:bg-clinical-critical-soft hover:text-clinical-critical"
          onClick={onLogout}
        >
          <LogOut className="h-4 w-4" />
          Sign Out of Medimate
        </Button>
      </div>
    </div>
  );
}
