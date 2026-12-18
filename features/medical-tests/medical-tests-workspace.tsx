'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/page-header';
import { FileDropzone } from '@/components/shared/file-dropzone';
import { LabTestCard } from '@/components/shared/lab-test-card';
import { MedicalDisclaimer } from '@/components/shared/medical-disclaimer';
import { ErrorState } from '@/components/shared/status-views';
import { LabSummarySkeleton } from '@/components/shared/clinical-skeletons';
import { SaveButton } from '@/components/save-button';
import { LabVialIcon } from '@/components/icons/medical-icons';
import { useApiMode } from '@/lib/api/api-mode';
import { SAMPLE_LAB_TESTS } from '@/lib/api/mocks/medical-mocks';
import { MedicalTestsService } from '@/lib/api/services/medical-tests.service';
import { readImageFileAsDataUrl } from '@/lib/security/sanitize';
import { summarizeLabResults } from '@/lib/utils/clinical';
import { normalizeError } from '@/lib/errors/app-error';
import { useHistory } from '@/hooks/use-history';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';
import { AlertService } from '@/lib/alerts';
import type { LabTestResult } from '@/lib/types/medical';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  CheckCircle2,
  Clock,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

export function MedicalTestsWorkspace() {
  const usingDemo = useApiMode(
    (s) =>
      s.preference === 'demo' || (s.preference === 'auto' && !s.backendReachable)
  );

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [results, setResults] = useState<LabTestResult[] | null>(() =>
    usingDemo ? SAMPLE_LAB_TESTS : null
  );
  const [loading, setLoading] = useState(false);
  const [processingStage, setProcessingStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [expandedTest, setExpandedTest] = useState<string | null>(() =>
    usingDemo
      ? SAMPLE_LAB_TESTS.find((t) => t.critical)?.name ||
        SAMPLE_LAB_TESTS[0]?.name ||
        null
      : null
  );

  const abortRef = useRef<AbortController | null>(null);
  const { saveMedicalTest } = useHistory({ autoLoad: false });

  useEffect(() => {
    if (usingDemo && !results && !loading && !file) {
      setResults(SAMPLE_LAB_TESTS);
      setExpandedTest(
        SAMPLE_LAB_TESTS.find((t) => t.critical)?.name ||
          SAMPLE_LAB_TESTS[0]?.name ||
          null
      );
    }
  }, [usingDemo, results, loading, file]);

  const { isSlow } = useLoadingTimeout({
    isLoading: loading,
    slowThresholdMs: 5000,
    hardLimitMs: 30000,
    onHardTimeout: () => {
      abortRef.current?.abort();
      setLoading(false);
      setProcessingStage(null);
      setError('Lab analysis timed out after 30 seconds. Please try again.');
    },
  });

  const summary = useMemo(() => summarizeLabResults(results || []), [results]);

  const categories = useMemo(() => {
    if (!results) return [];
    const set = new Set<string>();
    results.forEach((r) => {
      if (r.category && r.category.toLowerCase() !== 'extended') {
        set.add(r.category);
      }
    });
    return Array.from(set);
  }, [results]);

  const filteredResults = useMemo(() => {
    if (!results) return [];
    if (activeTab === 'all') return results;
    if (activeTab === 'critical') return results.filter((r) => r.critical);
    return results.filter(
      (r) => r.category?.toLowerCase() === activeTab.toLowerCase()
    );
  }, [results, activeTab]);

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

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a lab report image first.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setLoading(true);
    setProcessingStage('Extracting biomarkers and reference ranges...');

    try {
      const { tests } = await MedicalTestsService.analyzeReport(
        file,
        controller.signal
      );
      setResults(tests);
      setActiveTab('all');
      setExpandedTest(
        tests.find((t) => t.critical)?.name || tests[0]?.name || null
      );
      AlertService.success(
        `Analyzed ${tests.length} lab biomarker${tests.length === 1 ? '' : 's'}.`
      );
    } catch (err) {
      if ((err as { name?: string })?.name === 'CanceledError') return;
      const appErr = normalizeError(err, 'Unable to analyze this lab report.');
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
    setResults(usingDemo ? SAMPLE_LAB_TESTS : null);
    setExpandedTest(null);
    setError(null);
    setLoading(false);
    setProcessingStage(null);
    setActiveTab('all');
  };

  const handleSaveReport = async () => {
    if (!results) return false;
    return saveMedicalTest({
      fileName: file?.name || `lab_report_${Date.now()}.png`,
      results: { tests: results },
    });
  };

  const handleSaveSingle = async (test: LabTestResult) => {
    return saveMedicalTest({
      fileName: `${test.name}.png`,
      results: { tests: [test] },
    });
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader
        title="Medical Test Analysis"
        description="Upload a lab report photo to compare each biomarker against its reference range and spot values that need follow-up."
        icon={LabVialIcon}
      />

      {error && (
        <div className="mb-6">
          <ErrorState
            title="Could not analyze lab report"
            message={error}
            onClear={handleClear}
            onRetry={file ? handleAnalyze : undefined}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <FileDropzone
            preview={preview}
            loading={loading}
            processingStage={processingStage}
            title="Drop your medical test report here"
            subtitle="Normal, high, low and critical values are grouped automatically."
            analyzeLabel="Analyze Lab Report"
            onSelectFile={handleSelectFile}
            onAnalyze={handleAnalyze}
            onClear={handleClear}
            highlights={[
              { icon: CheckCircle2, text: 'Normal range gauges' },
              { icon: AlertTriangle, text: 'Critical flags' },
              { icon: TrendingUp, text: 'High / Low status' },
              { icon: Activity, text: 'Overall balance score' },
            ]}
          />
        </div>

        <div className="min-w-0 lg:col-span-6">
          <Card className="clinical-surface flex min-h-[360px] flex-col rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                <h2 className="font-heading text-lg font-semibold">
                  Report Summary
                </h2>
              </div>
              {results && <SaveButton onSave={handleSaveReport} />}
            </div>

            {loading ? (
              <LabSummarySkeleton
                stage={processingStage}
                isSlow={isSlow}
                onCancel={handleClear}
              />
            ) : results ? (
              <div className="flex flex-1 flex-col space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-clinical-safe/25 bg-clinical-safe-soft p-3.5 text-center">
                    <div className="tabular-clinical font-heading text-2xl font-bold text-clinical-safe">
                      {summary.normal}
                    </div>
                    <div className="mt-0.5 text-[13px] font-medium text-clinical-safe">
                      Normal
                    </div>
                  </div>
                  <div className="rounded-2xl border border-clinical-critical/25 bg-clinical-critical-soft p-3.5 text-center">
                    <div className="tabular-clinical font-heading text-2xl font-bold text-clinical-critical">
                      {summary.high}
                    </div>
                    <div className="mt-0.5 flex items-center justify-center gap-1 text-[13px] font-medium text-clinical-critical">
                      <TrendingUp className="h-3.5 w-3.5" />
                      High
                    </div>
                  </div>
                  <div className="rounded-2xl border border-clinical-info/25 bg-clinical-info-soft p-3.5 text-center">
                    <div className="tabular-clinical font-heading text-2xl font-bold text-clinical-info">
                      {summary.low}
                    </div>
                    <div className="mt-0.5 flex items-center justify-center gap-1 text-[13px] font-medium text-clinical-info">
                      <TrendingDown className="h-3.5 w-3.5" />
                      Low
                    </div>
                  </div>
                </div>

                {summary.critical > 0 && (
                  <div className="flex items-start gap-3 rounded-2xl border border-clinical-critical/35 bg-clinical-critical-soft p-4">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-clinical-critical" />
                    <div>
                      <div className="text-[14px] font-semibold text-clinical-critical">
                        {summary.critical} Critical{' '}
                        {summary.critical === 1 ? 'Value' : 'Values'} Flagged
                      </div>
                      <p className="mt-0.5 text-[13px] text-foreground/85">
                        Review the highlighted biomarker below and share this
                        report with your doctor promptly.
                      </p>
                    </div>
                  </div>
                )}

                <div className="rounded-2xl border border-border bg-background/70 p-4">
                  <div className="mb-2 flex items-center justify-between text-[14px]">
                    <span className="font-medium text-foreground">
                      Biomarkers Within Normal Range
                    </span>
                    <span className="tabular-clinical font-heading font-bold text-primary">
                      {summary.score}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${summary.score}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      Updated: {results[0]?.lastUpdated || 'Today'} ·{' '}
                      {results.length} tests analyzed
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="mt-auto gap-2 rounded-full"
                  onClick={() =>
                    document
                      .getElementById('detailed-lab-results')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  Inspect Detailed Biomarkers
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <p className="py-10 text-[15px] text-muted-foreground">
                Upload a lab report photo on the left to inspect biomarkers
                against reference ranges.
              </p>
            )}
          </Card>
        </div>
      </div>

      {results && (
        <section id="detailed-lab-results" className="mt-8 space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="font-heading text-xl font-semibold sm:text-2xl">
              Detailed Biomarker Breakdown
            </h2>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex h-auto flex-wrap justify-start gap-1 rounded-xl bg-secondary/70 p-1">
                <TabsTrigger value="all" className="rounded-lg text-[13px]">
                  All ({results.length})
                </TabsTrigger>
                {summary.critical > 0 && (
                  <TabsTrigger
                    value="critical"
                    className="gap-1 rounded-lg text-[13px] text-clinical-critical"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Critical ({summary.critical})
                  </TabsTrigger>
                )}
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
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredResults.map((test) => (
              <LabTestCard
                key={test.name}
                test={test}
                expanded={expandedTest === test.name}
                onToggleExpand={() =>
                  setExpandedTest(expandedTest === test.name ? null : test.name)
                }
                onSave={() => handleSaveSingle(test)}
              />
            ))}
          </div>
        </section>
      )}

      <MedicalDisclaimer className="mt-8" />
    </div>
  );
}
