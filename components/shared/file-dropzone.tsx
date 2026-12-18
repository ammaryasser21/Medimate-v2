'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Loader2, Sparkles, Upload, X } from 'lucide-react';

interface FileDropzoneProps {
  preview: string | null;
  loading: boolean;
  processingStage: string | null;
  title: string;
  subtitle: string;
  analyzeLabel: string;
  sampleLabel?: string;
  onSelectFile: (file: File) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onLoadSample?: () => void;
  highlights?: Array<{ icon: React.ComponentType<{ className?: string }>; text: string }>;
}

export function FileDropzone({
  preview,
  loading,
  processingStage,
  title,
  subtitle,
  analyzeLabel,
  sampleLabel = 'Try Sample Document',
  onSelectFile,
  onAnalyze,
  onClear,
  onLoadSample,
  highlights,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      onSelectFile(dropped);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      onSelectFile(selected);
    }
    e.target.value = '';
  };

  return (
    <Card className="clinical-surface overflow-hidden rounded-2xl p-4 sm:p-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'flex min-h-[260px] w-full min-w-0 flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 transition-colors sm:min-h-[340px] sm:p-6 lg:min-h-[390px]',
          isDragging
            ? 'border-primary bg-primary-soft/50'
            : 'border-border bg-background/60'
        )}
      >
        {preview ? (
          <div className="w-full min-w-0 space-y-4">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-[420px] overflow-hidden rounded-xl border bg-card shadow-sm">
              <Image
                src={preview}
                alt="Uploaded medical document preview"
                fill
                className="object-contain p-2"
                unoptimized
              />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute right-2.5 top-2.5 h-8 w-8 rounded-full shadow-sm"
                onClick={onClear}
                aria-label="Remove uploaded image"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                className="w-full min-w-0 shrink-0 overflow-hidden rounded-xl sm:w-auto sm:flex-1"
                size="lg"
                onClick={onAnalyze}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 shrink-0 animate-spin" />
                    <span className="truncate">Analyzing...</span>
                  </>
                ) : (
                  <span className="truncate">{analyzeLabel}</span>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full shrink-0 rounded-xl sm:w-auto"
                onClick={onClear}
              >
                {loading ? 'Cancel' : 'Replace'}
              </Button>
            </div>

            {loading && processingStage && (
              <p className="text-center text-xs text-muted-foreground">
                {processingStage}
              </p>
            )}
          </div>
        ) : (
          <div className="flex w-full max-w-md flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Upload className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-lg font-semibold text-foreground">
              {title}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
            <p className="mt-1 text-xs text-muted-foreground/80">
              Supports JPG, PNG, and WebP images up to 10MB
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <Button asChild className="rounded-full px-5">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    className="hidden"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileInput}
                  />
                  Choose Image
                </label>
              </Button>

              {onLoadSample && (
                <Button
                  type="button"
                  variant="outline"
                  className="gap-1.5 rounded-full px-4"
                  onClick={onLoadSample}
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  {sampleLabel}
                </Button>
              )}
            </div>

            {highlights && highlights.length > 0 && (
              <div className="mt-6 w-full border-t border-border/70 pt-4 sm:mt-7 sm:pt-5">
                <div className="grid grid-cols-1 gap-2 text-left sm:grid-cols-2 sm:gap-2.5">
                  {highlights.map((item, idx) => {
                    const ItemIcon = item.icon;
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2 rounded-lg bg-card px-2.5 py-2 text-xs text-muted-foreground"
                      >
                        <ItemIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
                        <span className="truncate">{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
