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
  description: string;
  icon: ComponentType<MedicalIconProps>;
}

export const CLINICAL_ROUTES: ClinicalRoute[] = [
  {
    href: '/chatbot',
    label: 'Ask Doctor AI',
    shortLabel: 'Doctor AI',
    description: 'Calm 24/7 AI medical Q&A and symptom guidance',
    icon: StethoscopePulseIcon,
  },
  {
    href: '/prescription',
    label: 'Scan Prescription',
    shortLabel: 'Rx Scan',
    description: 'Extract medication names, dosages, and daily schedules',
    icon: RxScanIcon,
  },
  {
    href: '/medical-tests',
    label: 'Medical Tests',
    shortLabel: 'Lab Tests',
    description: 'Visualize lab biomarkers with clear normal ranges',
    icon: LabVialIcon,
  },
  {
    href: '/drug-interactions',
    label: 'Drug Interactions',
    shortLabel: 'Safety Check',
    description: 'Verify potential interactions between your medications',
    icon: MoleculeShieldIcon,
  },
  {
    href: '/recommendation',
    label: 'Medicine Guide',
    shortLabel: 'Medicines',
    description: 'Explore uses, drug classes, and side effects',
    icon: CapsuleGuideIcon,
  },
  {
    href: '/profile',
    label: 'My Health',
    shortLabel: 'Profile',
    description: 'Manage your patient record, favorites, and reports',
    icon: PatientHeartIcon,
  },
];

export const WORKSPACE_PATH_PREFIXES = CLINICAL_ROUTES.map((r) => r.href);

export function isWorkspaceRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return WORKSPACE_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
