'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bookmark, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { AlertService } from '@/lib/alerts';

interface SaveButtonProps {
  onSave: () => Promise<boolean>;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'default' | 'lg' | 'icon';
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  label?: string;
  iconOnly?: boolean;
}

export function SaveButton({
  onSave,
  disabled = false,
  className,
  size = 'sm',
  variant = 'outline',
  label = 'Save to Record',
  iconOnly = false,
}: SaveButtonProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { isAuthenticated, user, getUserId } = useAuth();

  const handleSave = async () => {
    if (isSaving || disabled) return;

    if (!isAuthenticated || !getUserId() || !user?.email) {
      AlertService.warning(
        'Please sign in (or click "Try Demo Patient" on Sign In) to save items to your Health Record.'
      );
      return;
    }

    setIsSaving(true);
    try {
      const success = await onSave();
      if (success) {
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2400);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={handleSave}
      disabled={disabled || isSaving}
      size={size}
      variant={variant}
      title={isSaved ? 'Saved to Health Record' : label}
      aria-label={label}
      className={cn(
        'transition-all duration-200',
        isSaved &&
          'border-clinical-safe/40 bg-clinical-safe-soft text-clinical-safe hover:bg-clinical-safe-soft',
        className
      )}
    >
      {isSaving ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isSaved ? (
        <Check className="h-4 w-4" />
      ) : (
        <Bookmark className="h-4 w-4" />
      )}
      {!iconOnly && (
        <span className="ml-1.5">
          {isSaving ? 'Saving...' : isSaved ? 'Saved' : label}
        </span>
      )}
    </Button>
  );
}
