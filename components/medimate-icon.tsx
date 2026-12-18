'use client';

import React from 'react';
import { MedimateBrandMark } from '@/components/icons/medical-icons';

interface MedimateIconProps {
  className?: string;
  size?: number;
  color?: 'blue' | 'black' | 'white' | 'auto';
  rotate?: number;
}

export function MedimateIcon({
  className = '',
  size = 32,
}: MedimateIconProps) {
  return <MedimateBrandMark size={size} className={className} />;
}

export default MedimateIcon;
