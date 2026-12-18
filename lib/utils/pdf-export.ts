import jsPDF from 'jspdf';
import type { ExtractedMedicine, PatientUser } from '@/lib/types/medical';
import type { HistoryItem } from '@/lib/types/history';
import { isSafeImageDataUrl } from '@/lib/security/sanitize';

function ensurePageSpace(doc: jsPDF, y: number, needed = 24): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (y + needed > pageHeight - 16) {
    doc.addPage();
    return 20;
  }
  return y;
}

export function exportPrescriptionReportPdf(
  medicines: ExtractedMedicine[],
  previewDataUrl?: string | null
): void {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text('Medimate — Prescription Analysis Report', 14, 15);
  doc.setFontSize(9);
  doc.text(`Generated ${new Date().toLocaleDateString()}`, 14, 21);

  let y = 34;
  doc.setTextColor(15, 23, 42);

  if (previewDataUrl && isSafeImageDataUrl(previewDataUrl)) {
    try {
      const imgProps = doc.getImageProperties(previewDataUrl);
      const maxW = pageWidth - 28;
      const maxH = 75;
      const ratio = Math.min(maxW / imgProps.width, maxH / imgProps.height);
      const drawW = imgProps.width * ratio;
      const drawH = imgProps.height * ratio;
      const format = previewDataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
      doc.addImage(previewDataUrl, format, 14, y, drawW, drawH);
      y += drawH + 10;
    } catch {
      // Skip image embedding gracefully if unsupported by jsPDF
    }
  }

  doc.setFontSize(13);
  doc.setTextColor(15, 118, 110);
  doc.text(`Detected Medications (${medicines.length})`, 14, y);
  y += 8;

  doc.setTextColor(30, 41, 59);
  medicines.forEach((med, idx) => {
    y = ensurePageSpace(doc, y, 28);
    doc.setFontSize(11);
    doc.text(`${idx + 1}. ${med.name}${med.category ? ` (${med.category})` : ''}`, 14, y);
    y += 6;

    doc.setFontSize(9.5);
    const details = [
      med.dosage ? `Dosage: ${med.dosage}` : null,
      med.frequency ? `Frequency: ${med.frequency}` : null,
      med.duration ? `Duration: ${med.duration}` : null,
    ].filter(Boolean);

    if (details.length) {
      doc.text(details.join('  |  '), 18, y);
      y += 5.5;
    }

    if (med.instructions?.length) {
      const lines = doc.splitTextToSize(
        `Instructions: ${med.instructions.join('; ')}`,
        pageWidth - 36
      );
      doc.text(lines, 18, y);
      y += lines.length * 4.8 + 2;
    }

    if (med.warnings?.length) {
      doc.setTextColor(190, 18, 60);
      const warnLines = doc.splitTextToSize(
        `Warnings: ${med.warnings.join('; ')}`,
        pageWidth - 36
      );
      doc.text(warnLines, 18, y);
      doc.setTextColor(30, 41, 59);
      y += warnLines.length * 4.8 + 2;
    }
    y += 4;
  });

  y = ensurePageSpace(doc, y, 16);
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Disclaimer: Generated for patient reference only. Always verify dosages with your prescribing physician or pharmacist.',
    14,
    y + 4
  );

  doc.save('medimate-prescription-report.pdf');
}

export function exportPatientHealthReportPdf(
  user: PatientUser | null,
  history: HistoryItem[]
): void {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text('Medimate — Personal Health Summary', 14, 15);
  doc.setFontSize(9);
  doc.text(`Prepared ${new Date().toLocaleDateString()}`, 14, 21);

  let y = 36;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text('Patient Profile', 14, y);
  y += 6;
  doc.setFontSize(10);
  doc.text(`Name: ${user?.username || 'Patient'}`, 14, y);
  y += 5;
  doc.text(`Email: ${user?.email || 'Not provided'}`, 14, y);
  y += 5;
  if (user?.gender) {
    doc.text(`Gender: ${user.gender}`, 14, y);
    y += 5;
  }
  y += 6;

  doc.setFontSize(12);
  doc.setTextColor(15, 118, 110);
  doc.text(`Saved Medical Records (${history.length})`, 14, y);
  y += 8;
  doc.setTextColor(30, 41, 59);

  if (history.length === 0) {
    doc.setFontSize(10);
    doc.text('No saved prescriptions or medical tests yet.', 14, y);
  } else {
    history.forEach((item, idx) => {
      y = ensurePageSpace(doc, y, 24);
      doc.setFontSize(11);
      const label =
        item.type === 'prescription' ? 'Prescription' : 'Medical Test';
      doc.text(
        `${idx + 1}. [${label}] ${item.fileName} — ${new Date(
          item.uploadedAt
        ).toLocaleDateString()}`,
        14,
        y
      );
      y += 6;
      doc.setFontSize(9.5);

      if (item.type === 'prescription' && item.results.medicines?.length) {
        item.results.medicines.forEach((med) => {
          y = ensurePageSpace(doc, y, 10);
          doc.text(
            `• ${med.name} — ${med.dosage || 'See label'} (${med.frequency || 'As directed'})`,
            18,
            y
          );
          y += 5;
        });
      }

      if (item.type === 'medical-test' && item.results.tests?.length) {
        item.results.tests.forEach((test) => {
          y = ensurePageSpace(doc, y, 10);
          doc.text(
            `• ${test.name}: ${test.value} ${test.unit} (Ref: ${test.normalRange.min}-${test.normalRange.max})${test.critical ? ' [CRITICAL]' : ''}`,
            18,
            y
          );
          y += 5;
        });
      }
      y += 4;
    });
  }

  doc.save('medimate-health-report.pdf');
}
