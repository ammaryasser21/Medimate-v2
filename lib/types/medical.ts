export interface FavoriteMedicine {
  id: number;
  name: string;
  category: string;
  dosage: string;
  usage: string;
  sideEffects: string[];
  rating: number;
  reviews: number;
}

export type UserRole = 'User' | 'Admin';

export interface PatientUser {
  _id: string;
  username?: string;
  email: string;
  gender?: 'Male' | 'Female';
  profileImage?: string;
  bio?: string;
  Role?: UserRole;
  createdAt?: string;
  updatedAt?: string;
  favorites?: FavoriteMedicine[];
}

export interface ExtractedMedicine {
  id: number;
  name: string;
  confidence: number;
  possibleMatches: string[];
  dosage?: string;
  frequency?: string;
  duration?: string;
  instructions?: string[];
  warnings?: string[];
  category?: string;
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night' | 'multiple';
  withFood?: boolean;
  withWater?: boolean;
}

export interface LabTestResult {
  name: string;
  value: number;
  unit: string;
  normalRange: {
    min: number;
    max: number;
  };
  critical: boolean;
  trend?: 'up' | 'down' | 'stable' | string;
  percentile?: number;
  lastUpdated?: string;
  category?: string;
  interpretation?: string;
}

export interface MedicineGuideItem {
  id: number;
  NAME: string;
  CLASS: string[];
  Uses: string[];
  SIDEEFFECT: string[];
}

export interface MedicineCatalogResponse {
  medicines: MedicineGuideItem[];
  totalPages: number;
  totalItems: number;
  classes: string[];
  uses: string[];
}

export type ChatCategory = 'general' | 'diagnosis' | 'medication' | 'lifestyle';

export interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  content: string;
  displayedContent: string;
  timestamp: Date;
  feedback?: 'like' | 'dislike';
  category?: ChatCategory;
  isExpanded?: boolean;
  isMedicalResponse?: boolean;
  isError?: boolean;
}

export interface ChatReply {
  message: string;
  is_medical: boolean;
  category?: ChatCategory;
}
