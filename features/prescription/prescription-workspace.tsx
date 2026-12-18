'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/page-header';
import { FileDropzone } from '@/components/shared/file-dropzone';
import { PrescriptionMedicineCard } from '@/components/shared/prescription-medicine-card';
import { MedicalDisclaimer } from '@/components/shared/medical-disclaimer';
import { EmptyState, ErrorState } from '@/components/shared/status-views';
import { PrescriptionSkeleton } from '@/components/shared/clinical-skeletons';
import { SaveButton } from '@/components/save-button';
import { RxScanIcon } from '@/components/icons/medical-icons';
import { PrescriptionService } from '@/lib/api/services/prescription.service';
import { createSampleDocumentImage } from '@/lib/api/mocks/medical-mocks';
import { readImageFileAsDataUrl } from '@/lib/security/sanitize';
import { exportPrescriptionReportPdf } from '@/lib/utils/pdf-export';
import { normalizeError } from '@/lib/errors/app-error';
import { useHistory } from '@/hooks/use-history';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';
import { AlertService } from '@/lib/alerts';
import type { ExtractedMedicine } from '@/lib/types/medical';
import {
  AlarmClock,
  Calendar,
  Download,
  FileText,
  Info,
  MessageSquare,
  Pill,
  Printer,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

export function PrescriptionWorkspace() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [results, setResults] = useState<ExtractedMedicine[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [processingStage, setProcessingStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const abortRef = useRef<AbortController | null>(null);
  const { savePrescription } = useHistory({ autoLoad: false });

  const { isSlow } = useLoadingTimeout({
    isLoading: loading,
    slowThresholdMs: 5000,
    hardLimitMs: 30000,
    onHardTimeout: () => {
      abortRef.current?.abort();
      setLoading(false);
      setProcessingStage(null);
      setError(
        'Analysis timed out after 30 seconds. Please try again or switch to Demo Mode.'
      );
    },
  });

  const categories = useMemo(() => {
    if (!results) return [];
    const set = new Set<string>();
    results.forEach((med) => {
      if (med.category && med.category.toLowerCase() !== 'expired') {
        set.add(med.category);
      }
    });
    return Array.from(set);
  }, [results]);

  const filteredResults = useMemo(() => {
    if (!results) return [];
    if (activeCategory === 'all') return results;
    return results.filter(
      (med) => med.category?.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [results, activeCategory]);

  const handleSelectFile = async (selectedFile: File) => {
    setError(null);
    setResults(null);
    try {
      const dataUrl = await readImageFileAsDataUrl(selectedFile);
      setFile(selectedFile);
      setPreview(dataUrl);
    } catch (err) {
      const appErr = normalizeError(err, 'Invalid image file.');
      setError(appErr.message);
      AlertService.error(appErr.message);
    }
  };

  const handleLoadSample = () => {
    setError(null);
    const sample = createSampleDocumentImage('prescription');
    setFile(sample.file);
    setPreview(sample.previewUrl);
    AlertService.info(
      'Sample prescription loaded. Click "Analyze Prescription" to see extracted medications.'
    );
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a prescription image first.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setLoading(true);
    setProcessingStage('Reading prescription & identifying dosages...');

    try {
      const { medicines } = await PrescriptionService.analyzePrescription(
        file,
        controller.signal
      );
      setResults(medicines);
      setActiveCategory('all');
      AlertService.success(
        `Detected ${medicines.length} medication${medicines.length === 1 ? '' : 's'} from your prescription.`
      );
    } catch (err) {
      if ((err as { name?: string })?.name === 'CanceledError') return;
      const appErr = normalizeError(err, 'Unable to analyze this prescription.');
      setError(appErr.message);
    } finally {
      setLoading(false);
      setProcessingStage(null);
    }
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setFile(null);
    setPreview(null);
    setResults(null);
    setError(null);
    setLoading(false);
    setProcessingStage(null);
    setActiveCategory('all');
  };

  const handleSaveAll = async () => {
    if (!results || !file) return false;
    return savePrescription({
      fileName: file.name || `prescription_${Date.now()}.png`,
      results: { medicines: results },
    });
  };

  const handleSaveSingle = async (medicine: ExtractedMedicine) => {
    return savePrescription({
      fileName: `${medicine.name}.png`,
      results: { medicines: [medicine] },
    });
  };

  const handleDownloadPdf = () => {
    if (!results?.length) return;
    try {
      exportPrescriptionReportPdf(results, preview);
      AlertService.success('Prescription report PDF downloaded.');
    } catch {
      AlertService.error('Could not generate the PDF report.');
    }
  };

  return (
    <div className="container max-w-6xl py-6 sm:py-8">
      <PageHeader
        eyebrow="Smart Rx Reader"
        title="Scan Prescription"
        description="Upload a photo of your prescription to extract clear medication names, dosages, daily timing, and safety instructions."
        icon={RxScanIcon}
      />

      {error && (
        <div className="mb-6">
          <ErrorState
            title="Could not read prescription"
            message={error}
            onClear={handleClear}
            onRetry={file ? handleAnalyze : undefined}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upload Column */}
        <div className="min-w-0 lg:col-span-5">
          <FileDropzone
            preview={preview}
            loading={loading}
            processingStage={processingStage}
            title="Drop your prescription photo here"
            subtitle="Clear lighting helps extract every dosage accurately."
            analyzeLabel="Analyze Prescription"
            sampleLabel="Try Sample Rx"
            onSelectFile={handleSelectFile}
            onAnalyze={handleAnalyze}
            onClear={handleClear}
            onLoadSample={handleLoadSample}
            highlights={[
              { icon: Pill, text: 'Medication names' },
              { icon: Info, text: 'Dosage & strength' },
              { icon: AlarmClock, text: 'Daily schedule' },
              { icon: Calendar, text: 'Course duration' },
              { icon: ShieldAlert, text: 'Safety warnings' },
              { icon: Sparkles, text: 'Plain instructions' },
            ]}
          />
        </div>

        {/* Results Column */}
        <div className="min-w-0 lg:col-span-7">
          <Card className="clinical-surface flex min-h-[390px] flex-col rounded-2xl p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-lg font-semibold">
                  Detected Medications
                </h2>
              </div>

              {results && (
                <div className="no-print flex flex-wrap items-center gap-1.5">
                  <SaveButton onSave={handleSaveAll} />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1.5 rounded-lg"
                    onClick={handleDownloadPdf}
                  >
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">PDF</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-lg"
                    onClick={() => window.print()}
                    aria-label="Print prescription summary"
                  >
                    <Printer className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {loading ? (
              <PrescriptionSkeleton
                stage={processingStage}
                isSlow={isSlow}
                onCancel={handleClear}
              />
            ) : results ? (
              <div className="space-y-4">
                {categories.length > 0 && (
                  <Tabs value={activeCategory} onValueChange={setActiveCategory}>
                    <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-secondary/70 p-1">
                      <TabsTrigger value="all" className="rounded-lg text-xs">
                        All ({results.length})
                      </TabsTrigger>
                      {categories.map((cat) => (
                        <TabsTrigger
                          key={cat}
                          value={cat.toLowerCase()}
                          className="rounded-lg text-xs"
                        >
                          {cat}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>
                )}

                <div className="space-y-4">
                  {filteredResults.map((medicine) => (
                    <PrescriptionMedicineCard
                      key={medicine.id}
                      medicine={medicine}
                      onSave={() => handleSaveSingle(medicine)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center">
                <EmptyState
                  icon={<RxScanIcon size={24} />}
                  title="Waiting for a prescription"
                  description='Upload a clear photo on the left or click "Try Sample Rx" to preview structured dosage cards.'
                />
              </div>
            )}
          </Card>
        </div>
      </div>

      {results && (
        <Card className="clinical-surface mt-6 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-heading text-base font-semibold">
                Helpful Next Steps
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Double-check interactions between these medicines or ask Doctor AI
                about timing and side effects.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" className="gap-1.5 rounded-full">
                <Link href="/drug-interactions">
                  <ShieldAlert className="h-4 w-4" />
                  Check Interactions
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="gap-1.5 rounded-full">
                <Link href="/chatbot">
                  <MessageSquare className="h-4 w-4" />
                  Ask Doctor AI
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="gap-1.5 rounded-full">
                <Link href="/recommendation">
                  <Search className="h-4 w-4" />
                  Medicine Guide
                </Link>
              </Button>
            </div>
          </div>
        </Card>
      )}

      <MedicalDisclaimer className="mt-6" />
    </div>
  );
}
