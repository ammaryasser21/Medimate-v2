import type { ComponentType } from 'react';
import {
  CapsuleGuideIcon,
  LabVialIcon,
  MoleculeShieldIcon,
  PatientHeartIcon,
  RxScanIcon,
  StethoscopePulseIcon,
  type MedicalIconProps,
} from '@/components/icons/medical-icons';

export interface ClinicalRoute {
  href: string;
  label: string;
  shortLabel: string;
  mobileLabel: string;
  description: string;
  icon: ComponentType<MedicalIconProps>;
}

export const CLINICAL_ROUTES: ClinicalRoute[] = [
  {
    href: '/chatbot',
    label: 'Ask Doctor AI',
    shortLabel: 'Doctor AI',
    mobileLabel: 'Doctor AI',
    description: 'Ask a question about a symptom, a dose or a lab number.',
    icon: StethoscopePulseIcon,
  },
  {
    href: '/prescription',
    label: 'Scan Prescription',
    shortLabel: 'Rx Scan',
    mobileLabel: 'Rx Scan',
    description: 'Extract medication names, doses and daily schedules.',
    icon: RxScanIcon,
  },
  {
    href: '/medical-tests',
    label: 'Medical Tests',
    shortLabel: 'Lab Tests',
    mobileLabel: 'Lab Tests',
    description: 'View lab biomarkers against their normal reference ranges.',
    icon: LabVialIcon,
  },
  {
    href: '/drug-interactions',
    label: 'Drug Interactions',
    shortLabel: 'Safety Check',
    mobileLabel: 'Safety',
    description: 'Check potential interactions between your medications.',
    icon: MoleculeShieldIcon,
  },
  {
    href: '/recommendation',
    label: 'Medicine Guide',
    shortLabel: 'Medicines',
    mobileLabel: 'Medicines',
    description: 'Look up drug classes, common uses and side effects.',
    icon: CapsuleGuideIcon,
  },
  {
    href: '/profile',
    label: 'My Health',
    shortLabel: 'My Health',
    mobileLabel: 'My Health',
    description: 'View saved records, bookmarked medicines and preferences.',
    icon: PatientHeartIcon,
  },
];

/** Five primary items for the mobile bottom bar so labels never truncate at 390px. */
export const MOBILE_TAB_ROUTES: ClinicalRoute[] = CLINICAL_ROUTES.filter(
  (route) => route.href !== '/recommendation'
);

export const WORKSPACE_PATH_PREFIXES = CLINICAL_ROUTES.map((r) => r.href);

export function isWorkspaceRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return WORKSPACE_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
