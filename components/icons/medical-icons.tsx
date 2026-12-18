import * as React from 'react';

export interface MedicalIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Medimate Brand Mark — Bespoke rounded medical cross integrated with a calm heart-pulse wave.
 */
export function MedimateBrandMark({
  size = 32,
  className,
  ...props
}: MedicalIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="10"
        className="fill-primary"
      />
      <rect
        x="2.75"
        y="2.75"
        width="30.5"
        height="30.5"
        rx="9.25"
        stroke="white"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      {/* Medical Cross Soft Backdrop */}
      <path
        d="M15 9.5C15 8.67157 15.6716 8 16.5 8H19.5C20.3284 8 21 8.67157 21 9.5V15H26.5C27.3284 15 28 15.6716 28 16.5V19.5C28 20.3284 27.3284 21 26.5 21H21V26.5C21 27.3284 20.3284 28 19.5 28H16.5C15.6716 28 15 27.3284 15 26.5V21H9.5C8.67157 21 8 20.3284 8 19.5V16.5C8 15.6716 8.67157 15 9.5 15H15V9.5Z"
        fill="white"
        fillOpacity="0.2"
      />
      {/* Pulse Line */}
      <path
        d="M7.5 18.5H12.2L14.8 12.8L18.4 23.4L21.3 16.4L23.2 18.5H28.5"
        stroke="white"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Ask Doctor AI — Dual-tone clinical dialogue with integrated heartbeat pulse.
 */
export function StethoscopePulseIcon({
  size = 22,
  className,
  ...props
}: MedicalIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M4 6.5C4 5.11929 5.11929 4 6.5 4H17.5C18.8807 4 20 5.11929 20 6.5V14.5C20 15.8807 18.8807 17 17.5 17H10.5L6 20.5V17H6.5C5.11929 17 4 15.8807 4 14.5V6.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 10.75H9.6L11 8L12.9 13.4L14.4 10.75H16.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Scan Prescription — Prescription document with viewfinder scan brackets & Rx cue.
 */
export function RxScanIcon({
  size = 22,
  className,
  ...props
}: MedicalIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect
        x="5"
        y="3.5"
        width="14"
        height="17"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M8.5 8.2H12.5M8.5 11.8H15.5M8.5 15.4H13"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M2.5 8V6C2.5 4.89543 3.39543 4 4.5 4M21.5 8V6C21.5 4.89543 20.6046 4 19.5 4M2.5 16V18C2.5 19.1046 3.39543 20 4.5 20M21.5 16V18C21.5 19.1046 20.6046 20 19.5 20"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

/**
 * Medical Tests — Clinical lab flask with meniscus level and diagnostic ticks.
 */
export function LabVialIcon({
  size = 22,
  className,
  ...props
}: MedicalIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M9.5 3.5H14.5M10.5 3.5V9L5.8 17.2C5.15 18.35 5.98 19.75 7.3 19.75H16.7C18.02 19.75 18.85 18.35 18.2 17.2L13.5 9V3.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.6 14.5H16.4L17.9 17.2C18.45 18.18 17.74 19.4 16.62 19.4H7.38C6.26 19.4 5.55 18.18 6.1 17.2L7.6 14.5Z"
        fill="currentColor"
        fillOpacity="0.2"
      />
      <circle cx="11" cy="16.8" r="0.9" fill="currentColor" />
      <circle cx="13.8" cy="15.8" r="0.7" fill="currentColor" />
    </svg>
  );
}

/**
 * Drug Interactions — Clinical safety shield with intersecting capsule check.
 */
export function MoleculeShieldIcon({
  size = 22,
  className,
  ...props
}: MedicalIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M12 3L19 5.8V11.6C19 16.1 16.05 19.65 12 21C7.95 19.65 5 16.1 5 11.6V5.8L12 3Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 12.1L11.1 14L15 9.8"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Medicine Guide — Dual-tone medical capsule & reference emblem.
 */
export function CapsuleGuideIcon({
  size = 22,
  className,
  ...props
}: MedicalIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M10.2 5.2L18.8 13.8C20.2 15.2 20.2 17.4 18.8 18.8C17.4 20.2 15.2 20.2 13.8 18.8L5.2 10.2C3.8 8.8 3.8 6.6 5.2 5.2C6.6 3.8 8.8 3.8 10.2 5.2Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 9.5L9.5 14.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M10.2 5.2L14.5 9.5L9.5 14.5L5.2 10.2C3.8 8.8 3.8 6.6 5.2 5.2C6.6 3.8 8.8 3.8 10.2 5.2Z"
        fill="currentColor"
        fillOpacity="0.2"
      />
    </svg>
  );
}

/**
 * My Health Profile — Patient wellness heart with subtle clinical cross.
 */
export function PatientHeartIcon({
  size = 22,
  className,
  ...props
}: MedicalIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M12 20.2C12 20.2 4.2 15.3 4.2 9.4C4.2 6.85 6.2 4.8 8.65 4.8C10.15 4.8 11.45 5.6 12 6.8C12.55 5.6 13.85 4.8 15.35 4.8C17.8 4.8 19.8 6.85 19.8 9.4C19.8 15.3 12 20.2 12 20.2Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 9.5V14.5M9.5 12H14.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Comfort Eye Icon — Accessibility & patient visual comfort control.
 */
export function ComfortEyeIcon({
  size = 20,
  className,
  ...props
}: MedicalIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2.5 12C4.6 7.9 8.1 5.8 12 5.8C15.9 5.8 19.4 7.9 21.5 12C19.4 16.1 15.9 18.2 12 18.2C8.1 18.2 4.6 16.1 2.5 12Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="2.75"
        stroke="currentColor"
        strokeWidth="1.75"
      />
    </svg>
  );
}
