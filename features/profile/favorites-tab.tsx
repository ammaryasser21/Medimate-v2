'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/status-views';
import type { FavoriteMedicine } from '@/lib/types/medical';
import { buildSafeInternalUrl } from '@/lib/security/sanitize';
import { AlertService } from '@/lib/alerts';
import { Heart, MessageSquare, Pill, Search, Trash2 } from 'lucide-react';

interface FavoritesTabProps {
  favorites: FavoriteMedicine[];
  onRemove: (id: number) => void;
}

export function FavoritesTab({ favorites, onRemove }: FavoritesTabProps) {
  if (favorites.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-6 w-6" />}
        title="No saved medicines yet"
        description="Bookmark medicines in the Medicine Guide to keep quick dosage and side-effect references right here."
        action={
          <Button asChild size="sm" className="rounded-full">
            <Link href="/recommendation">Browse Medicine Guide</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-heading text-lg font-semibold">Saved Medicines</h3>
        <p className="text-sm text-muted-foreground">
          Your bookmarked medications for fast clinical lookup.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {favorites.map((med) => (
          <Card key={med.id} className="clinical-surface rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Pill className="h-4 w-4 text-primary" />
                  <h4 className="font-heading text-base font-semibold">
                    {med.name}
                  </h4>
                </div>
                {med.category && (
                  <Badge variant="secondary" className="rounded-full text-xs">
                    {med.category}
                  </Badge>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-clinical-critical"
                onClick={() => {
                  onRemove(med.id);
                  AlertService.success(`${med.name} removed from saved medicines.`);
                }}
                aria-label={`Remove ${med.name} from favorites`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            {med.usage && (
              <p className="mt-3 text-sm text-foreground/85">{med.usage}</p>
            )}

            {med.sideEffects && med.sideEffects.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground/80">
                  Common side effects:{' '}
                </span>
                {med.sideEffects.slice(0, 4).join(', ')}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2 border-t border-border/70 pt-3">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 rounded-lg text-xs"
              >
                <Link
                  href={buildSafeInternalUrl('/recommendation', {
                    search: med.name.split(' ')[0],
                  })}
                >
                  <Search className="h-3.5 w-3.5" />
                  View Details
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="h-8 gap-1.5 rounded-lg text-xs"
              >
                <Link
                  href={buildSafeInternalUrl('/chatbot', {
                    query: `Tell me about ${med.name} and key safety tips.`,
                  })}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Ask AI
                </Link>
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
