'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { PatientUser } from '@/lib/types/medical';
import { getSafeProfileImageSrc } from '@/lib/security/sanitize';
import { Camera, Clock, FileDown, Pencil, Sparkles } from 'lucide-react';

interface ProfileHeaderProps {
  user: PatientUser;
  isDemoSession: boolean;
  recordCount: number;
  favoritesCount: number;
  onEditClick: () => void;
  onDownloadReport: () => void;
  onAvatarSelect: (file: File) => void;
}

export function ProfileHeader({
  user,
  isDemoSession,
  recordCount,
  favoritesCount,
  onEditClick,
  onDownloadReport,
  onAvatarSelect,
}: ProfileHeaderProps) {
  const initials = (user.username || user.email || 'P')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const memberYear = user.createdAt
    ? new Date(user.createdAt).getFullYear()
    : new Date().getFullYear();

  const avatarSrc = getSafeProfileImageSrc(user.profileImage);

  return (
    <Card className="clinical-surface overflow-hidden rounded-3xl">
      <div className="bg-primary p-5 text-primary-foreground sm:p-8">
        <div className="flex flex-col items-center gap-5 md:flex-row md:items-center">
          <div className="relative shrink-0">
            <Avatar className="h-20 w-20 border-4 border-white/25 shadow-md sm:h-24 sm:w-24">
              {avatarSrc && (
                <AvatarImage
                  src={avatarSrc}
                  alt={user.username || 'Patient avatar'}
                />
              )}
              <AvatarFallback className="bg-white/15 font-heading text-xl font-bold text-white sm:text-2xl">
                {initials}
              </AvatarFallback>
            </Avatar>
            <label
              className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-primary shadow-md transition-transform hover:scale-105"
              title="Upload profile photo"
            >
              <Camera className="h-4 w-4" />
              <input
                type="file"
                className="hidden"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onAvatarSelect(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          <div className="min-w-0 flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <h2 className="break-words font-heading text-xl font-bold sm:text-2xl">
                {user.username || 'Patient'}
              </h2>
              {isDemoSession && (
                <Badge className="gap-1 border-white/25 bg-white/15 text-white hover:bg-white/20">
                  <Sparkles className="h-3 w-3" />
                  Demo Account
                </Badge>
              )}
            </div>
            <p className="mt-0.5 break-all text-xs text-white/85 sm:text-sm">{user.email}</p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs md:justify-start">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1">
                <Clock className="h-3 w-3 shrink-0" />
                Member since {memberYear}
              </span>
              <span className="tabular-clinical rounded-full bg-white/15 px-3 py-1">
                {recordCount} Saved {recordCount === 1 ? 'Record' : 'Records'}
              </span>
              <span className="tabular-clinical rounded-full bg-white/15 px-3 py-1">
                {favoritesCount} Saved {favoritesCount === 1 ? 'Medicine' : 'Medicines'}
              </span>
            </div>
          </div>

          <div className="flex w-full flex-wrap justify-center gap-2 md:w-auto md:shrink-0 md:justify-end">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-1.5 rounded-full bg-white/15 text-white hover:bg-white/25"
              onClick={onEditClick}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-1.5 rounded-full bg-white text-primary hover:bg-white/90"
              onClick={onDownloadReport}
            >
              <FileDown className="h-3.5 w-3.5" />
              Export PDF Report
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
