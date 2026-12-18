'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/page-header';
import { PatientHeartIcon } from '@/components/icons/medical-icons';
import { ProfileHeader } from '@/features/profile/profile-header';
import { PersonalInfoTab } from '@/features/profile/personal-info-tab';
import { MedicalHistoryTab } from '@/features/profile/medical-history-tab';
import { FavoritesTab } from '@/features/profile/favorites-tab';
import { SettingsTab } from '@/features/profile/settings-tab';
import { useAuth } from '@/lib/auth';
import { useHistory } from '@/hooks/use-history';
import { isValidObjectId } from '@/lib/security/user-id';
import { exportPatientHealthReportPdf } from '@/lib/utils/pdf-export';
import { AlertService } from '@/lib/alerts';
import { Heart, History, Settings, User } from 'lucide-react';

const VALID_TABS = new Set(['personal', 'history', 'favorites', 'settings']);

export function ProfileWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') || 'personal';
  const [activeTab, setActiveTab] = useState(
    VALID_TABS.has(tabParam) ? tabParam : 'personal'
  );
  const [isEditing, setIsEditing] = useState(false);

  const {
    user,
    isAuthenticated,
    isDemoSession,
    isLoading: authLoading,
    fetchUserProfile,
    updateUser,
    uploadProfileImage,
    removeFromFavorites,
    logout,
    getUserId,
  } = useAuth();

  const {
    history,
    isLoading: historyLoading,
    error: historyError,
    deleteHistoryItem,
    loadHistory,
  } = useHistory({ autoLoad: false });

  // Run independent profile refresh & medical history fetch in parallel (no waterfall)
  useEffect(() => {
    const userId = getUserId();
    if (!isAuthenticated || !userId) return;

    const tasks: Array<Promise<unknown>> = [loadHistory()];
    if (!isDemoSession && isValidObjectId(userId)) {
      tasks.push(fetchUserProfile(userId));
    }
    void Promise.allSettled(tasks);
  }, [isAuthenticated, isDemoSession, getUserId, fetchUserProfile, loadHistory]);

  useEffect(() => {
    if (VALID_TABS.has(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <PageHeader
          title="My Health Profile"
          description="Sign in to view your saved prescriptions, blood test timelines and bookmarked medicines."
          icon={PatientHeartIcon}
        />

        <Card className="clinical-surface mx-auto max-w-lg rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <PatientHeartIcon size={28} />
          </div>
          <h2 className="font-heading text-xl font-bold">
            Sign in to access your health record
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your prescriptions, lab reports, and favorite medications are stored
            under your private patient account.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button size="lg" className="rounded-full px-7" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button size="lg" variant="outline" className="rounded-full px-7" asChild>
              <Link href="/register">Create Account</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const handleAvatarSelect = async (file: File) => {
    try {
      await uploadProfileImage(file);
      AlertService.success('Profile photo updated.');
    } catch (err) {
      AlertService.error(
        err instanceof Error ? err.message : 'Unable to update photo.'
      );
    }
  };

  const handleDownloadPdf = () => {
    try {
      exportPatientHealthReportPdf(user, history);
      AlertService.success('Personal health summary PDF downloaded.');
    } catch {
      AlertService.error('Could not generate the PDF report.');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader
        title="My Health Profile"
        description="Manage your details, review saved prescriptions and lab reports, and adjust comfort settings."
        icon={PatientHeartIcon}
      />

      <div className="space-y-6">
        <ProfileHeader
          user={user}
          isDemoSession={isDemoSession}
          recordCount={history.length}
          favoritesCount={user.favorites?.length || 0}
          onEditClick={() => {
            setActiveTab('personal');
            setIsEditing(true);
          }}
          onDownloadReport={handleDownloadPdf}
          onAvatarSelect={handleAvatarSelect}
        />

        <Card className="clinical-surface rounded-3xl p-4 sm:p-6">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-6"
          >
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-2xl bg-secondary/70 p-1.5 sm:flex sm:flex-wrap sm:justify-start">
              <TabsTrigger
                value="personal"
                className="gap-1.5 rounded-xl px-2.5 py-2 text-xs sm:px-4 sm:text-sm"
              >
                <User className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span className="truncate">Personal Info</span>
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="gap-1.5 rounded-xl px-2.5 py-2 text-xs sm:px-4 sm:text-sm"
              >
                <History className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span className="truncate">Medical History</span>
              </TabsTrigger>
              <TabsTrigger
                value="favorites"
                className="gap-1.5 rounded-xl px-2.5 py-2 text-xs sm:px-4 sm:text-sm"
              >
                <Heart className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span className="truncate">Saved Medicines</span>
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="gap-1.5 rounded-xl px-2.5 py-2 text-xs sm:px-4 sm:text-sm"
              >
                <Settings className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span className="truncate">Preferences</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="personal">
              <PersonalInfoTab
                user={user}
                isEditing={isEditing}
                isSaving={authLoading}
                onStartEdit={() => setIsEditing(true)}
                onCancelEdit={() => setIsEditing(false)}
                onSubmit={async (values) => {
                  try {
                    await updateUser({
                      username: values.username,
                      email: values.email,
                      bio: values.bio ?? '',
                    });
                    AlertService.success('Profile details updated.');
                    setIsEditing(false);
                  } catch (err) {
                    AlertService.error(
                      err instanceof Error
                        ? err.message
                        : 'Failed to update profile.'
                    );
                  }
                }}
              />
            </TabsContent>

            <TabsContent value="history">
              <MedicalHistoryTab
                history={history}
                isLoading={historyLoading}
                error={historyError}
                onDelete={deleteHistoryItem}
                onRetry={loadHistory}
              />
            </TabsContent>

            <TabsContent value="favorites">
              <FavoritesTab
                favorites={user.favorites || []}
                onRemove={removeFromFavorites}
              />
            </TabsContent>

            <TabsContent value="settings">
              <SettingsTab
                onLogout={() => {
                  logout();
                  AlertService.success('Signed out safely.');
                  router.push('/');
                }}
              />
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
