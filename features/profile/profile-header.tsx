'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { PatientUser } from '@/lib/types/medical';
import { isSafeImageDataUrl } from '@/lib/security/sanitize';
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

  return (
    <Card className="clinical-surface overflow-hidden rounded-3xl">
      <div className="clinical-gradient p-6 text-white sm:p-8">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <div className="relative">
            <Avatar className="h-24 w-24 border-4 border-white/25 shadow-md">
              {isSafeImageDataUrl(user.profileImage) && (
                <AvatarImage
                  src={user.profileImage}
                  alt={user.username || 'Patient avatar'}
                />
              )}
              <AvatarFallback className="bg-white/15 font-heading text-2xl font-bold text-white">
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

          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="font-heading text-2xl font-bold">
                {user.username || 'Patient'}
              </h2>
              {isDemoSession && (
                <Badge className="gap-1 border-white/25 bg-white/15 text-white hover:bg-white/20">
                  <Sparkles className="h-3 w-3" />
                  Demo Account
                </Badge>
              )}
            </div>
            <p className="mt-0.5 text-sm text-white/85">{user.email}</p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs sm:justify-start">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1">
                <Clock className="h-3 w-3" />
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

          <div className="flex flex-wrap justify-center gap-2">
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
