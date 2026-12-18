import { ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MedicalDisclaimerProps {
  text?: string;
  className?: string;
}

export function MedicalDisclaimer({
  text = 'Medimate provides educational health information to support conversations with your care team. Always confirm diagnoses, dosages, and medication changes with a licensed doctor or pharmacist.',
  className,
}: MedicalDisclaimerProps) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-2xl border border-clinical-caution/30 bg-clinical-caution-soft/70 px-4 py-3.5 text-xs leading-relaxed text-clinical-caution sm:text-sm',
        className
      )}
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{text}</p>
    </div>
  );
}
