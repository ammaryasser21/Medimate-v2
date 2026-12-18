'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/lib/auth';
import { getSafeProfileImageSrc } from '@/lib/security/sanitize';
import { AlertService } from '@/lib/alerts';
import { Heart, History, LogOut, Settings, User } from 'lucide-react';

export function UserNav() {
  const { user, logout, isDemoSession } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const initials = (user.username || user.email || 'P')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    AlertService.success('You have been signed out safely.');
    router.push('/');
  };

  const avatarSrc = getSafeProfileImageSrc(user.profileImage);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative flex h-9 items-center gap-2 rounded-full pl-1 pr-2.5 hover:bg-secondary"
          aria-label="Open patient account menu"
        >
          <Avatar className="h-7 w-7 border border-primary/20">
            {avatarSrc && (
              <AvatarImage src={avatarSrc} alt={user.username || 'Patient'} />
            )}
            <AvatarFallback className="bg-primary-soft text-xs font-semibold text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-[110px] truncate text-sm font-medium sm:inline">
            {user.username || 'Patient'}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold leading-none">
                {user.username || 'Patient'}
              </p>
              {isDemoSession && (
                <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
                  Demo
                </span>
              )}
            </div>
            <p className="truncate text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profile" className="w-full cursor-pointer">
              <User className="mr-2 h-4 w-4 text-primary" />
              Health Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/profile?tab=history" className="w-full cursor-pointer">
              <History className="mr-2 h-4 w-4 text-primary" />
              Medical History
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/profile?tab=favorites" className="w-full cursor-pointer">
              <Heart className="mr-2 h-4 w-4 text-primary" />
              Saved Medicines
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/profile?tab=settings" className="w-full cursor-pointer">
              <Settings className="mr-2 h-4 w-4 text-primary" />
              Preferences
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer text-clinical-critical focus:text-clinical-critical"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
