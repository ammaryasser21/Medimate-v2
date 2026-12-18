'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/page-header';
import { FileDropzone } from '@/components/shared/file-dropzone';
import { PrescriptionMedicineCard } from '@/components/shared/prescription-medicine-card';
import { MedicalDisclaimer } from '@/components/shared/medical-disclaimer';
import { ErrorState } from '@/components/shared/status-views';
import { PrescriptionSkeleton } from '@/components/shared/clinical-skeletons';
import { SaveButton } from '@/components/save-button';
import { RxScanIcon } from '@/components/icons/medical-icons';
import { useApiMode } from '@/lib/api/api-mode';
import { SAMPLE_EXTRACTED_PRESCRIPTION } from '@/lib/api/mocks/medical-mocks';
import { PrescriptionService } from '@/lib/api/services/prescription.service';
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
} from 'lucide-react';

interface PrescriptionWorkspaceProps {
  initialSampleMode?: boolean;
}

export function PrescriptionWorkspace({
  initialSampleMode = false,
}: PrescriptionWorkspaceProps = {}) {
  const searchParams = useSearchParams();
  const wantsSample = initialSampleMode || searchParams.get('sample') === '1';
  const usingDemo = useApiMode(
    (s) =>
      s.preference === 'demo' || (s.preference === 'auto' && !s.backendReachable)
  );

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [sampleDismissed, setSampleDismissed] = useState(false);
  const [isSampleData, setIsSampleData] = useState<boolean>(
    () => usingDemo || wantsSample
  );
  const [results, setResults] = useState<ExtractedMedicine[] | null>(() =>
    usingDemo || wantsSample ? SAMPLE_EXTRACTED_PRESCRIPTION : null
  );
  const [loading, setLoading] = useState(false);
  const [processingStage, setProcessingStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const abortRef = useRef<AbortController | null>(null);
  const { savePrescription } = useHistory({ autoLoad: false });

  useEffect(() => {
    if (
      (usingDemo || wantsSample) &&
      !sampleDismissed &&
      !results &&
      !loading &&
      !file
    ) {
      setResults(SAMPLE_EXTRACTED_PRESCRIPTION);
      setIsSampleData(true);
    }
  }, [usingDemo, wantsSample, sampleDismissed, results, loading, file]);

  const { isSlow } = useLoadingTimeout({
    isLoading: loading,
    slowThresholdMs: 5000,
    hardLimitMs: 30000,
    onHardTimeout: () => {
      abortRef.current?.abort();
      setLoading(false);
      setProcessingStage(null);
      setError('Analysis timed out after 30 seconds. Please try again.');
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
    setSampleDismissed(true);
    setIsSampleData(false);
    setResults(null);
    setActiveCategory('all');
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

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a prescription image first.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setSampleDismissed(true);
    setIsSampleData(false);
    setResults(null);
    setLoading(true);
    setProcessingStage('Reading prescription and identifying doses...');

    try {
      const { medicines, source } = await PrescriptionService.analyzePrescription(
        file,
        controller.signal
      );
      setResults(medicines);
      setIsSampleData(source === 'demo');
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
    setSampleDismissed(true);
    setIsSampleData(false);
    setResults(null);
    setError(null);
    setLoading(false);
    setProcessingStage(null);
    setActiveCategory('all');
  };

  const handleSaveAll = async () => {
    if (!results || isSampleData) return false;
    return savePrescription({
      fileName: file?.name || `prescription_${Date.now()}.png`,
      results: { medicines: results },
    });
  };

  const handleSaveSingle = async (medicine: ExtractedMedicine) => {
    if (isSampleData) return false;
    return savePrescription({
      fileName: `${medicine.name}.png`,
      results: { medicines: [medicine] },
    });
  };

  const handleDownloadPdf = () => {
    if (!results?.length || isSampleData) return;
    try {
      exportPrescriptionReportPdf(results, preview);
      AlertService.success('Prescription report PDF downloaded.');
    } catch {
      AlertService.error('Could not generate the PDF report.');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader
        title="Scan Prescription"
        description="Upload a photo of your prescription to read back medication names, doses, daily timing and warnings."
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
        <div className="min-w-0 lg:col-span-5">
          <FileDropzone
            preview={preview}
            loading={loading}
            processingStage={processingStage}
            title="Drop your prescription photo here"
            subtitle="Clear lighting helps extract every dose accurately."
            analyzeLabel="Analyze Prescription"
            onSelectFile={handleSelectFile}
            onAnalyze={handleAnalyze}
            onClear={handleClear}
            highlights={[
              { icon: Pill, text: 'Medication names' },
              { icon: Info, text: 'Dose and strength' },
              { icon: AlarmClock, text: 'Daily schedule' },
              { icon: Calendar, text: 'Course duration' },
              { icon: ShieldAlert, text: 'Safety warnings' },
            ]}
          />
        </div>

        <div className="min-w-0 lg:col-span-7">
          <Card className="clinical-surface flex min-h-[360px] flex-col rounded-2xl p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-lg font-semibold">
                  Detected Medications
                </h2>
                {isSampleData && results && (
                  <Badge
                    variant="outline"
                    className="rounded-full border-clinical-caution/40 bg-clinical-caution-soft text-[12px] font-semibold text-clinical-caution hover:bg-clinical-caution-soft"
                  >
                    Sample data
                  </Badge>
                )}
              </div>

              {results && (
                <div className="no-print flex flex-wrap items-center gap-1.5">
                  <SaveButton onSave={handleSaveAll} disabled={isSampleData} />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1.5 rounded-lg"
                    disabled={isSampleData}
                    title={
                      isSampleData
                        ? 'Upload a prescription photo to export PDF'
                        : 'Download prescription PDF'
                    }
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
                    disabled={isSampleData}
                    title={
                      isSampleData
                        ? 'Upload a prescription photo to print'
                        : 'Print prescription summary'
                    }
                    onClick={() => {
                      if (!isSampleData) window.print();
                    }}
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
                {isSampleData && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-2 rounded-xl border border-clinical-caution/35 bg-clinical-caution-soft/80 px-3.5 py-2 text-[13px] font-medium text-clinical-caution"
                  >
                    <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      This is an example. Nothing here was read from your photo.
                    </span>
                  </div>
                )}

                {categories.length > 0 && (
                  <Tabs value={activeCategory} onValueChange={setActiveCategory}>
                    <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-secondary/70 p-1">
                      <TabsTrigger value="all" className="rounded-lg text-[13px]">
                        All ({results.length})
                      </TabsTrigger>
                      {categories.map((cat) => (
                        <TabsTrigger
                          key={cat}
                          value={cat.toLowerCase()}
                          className="rounded-lg text-[13px]"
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
                      saveDisabled={isSampleData}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="py-10 text-[15px] text-muted-foreground">
                Upload a prescription photo on the left to extract medication
                names, doses and daily schedules.
              </p>
            )}
          </Card>
        </div>
      </div>

      {results && (
        <Card className="clinical-surface mt-6 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-heading text-base font-semibold">
                Next steps
              </h3>
              <p className="mt-1 text-[14px] text-muted-foreground">
                Check interactions between these medicines or ask Doctor AI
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
