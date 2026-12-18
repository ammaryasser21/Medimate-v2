import { useEffect, useState } from 'react';

interface UseLoadingTimeoutOptions {
  isLoading: boolean;
  /** Seconds before showing a gentle "taking longer than expected" hint */
  slowThresholdMs?: number;
  /** Hard UI timeout ceiling in milliseconds */
  hardLimitMs?: number;
  /** Optional callback triggered automatically when the hard limit expires */
  onHardTimeout?: () => void;
}

export function useLoadingTimeout({
  isLoading,
  slowThresholdMs = 5000,
  hardLimitMs = 20000,
  onHardTimeout,
}: UseLoadingTimeoutOptions) {
  const [isSlow, setIsSlow] = useState(false);
  const [didTimeout, setDidTimeout] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setIsSlow(false);
      setDidTimeout(false);
      return;
    }

    setIsSlow(false);
    setDidTimeout(false);

    const slowTimer = window.setTimeout(() => {
      setIsSlow(true);
    }, slowThresholdMs);

    const hardTimer = window.setTimeout(() => {
      setDidTimeout(true);
      onHardTimeout?.();
    }, hardLimitMs);

    return () => {
      window.clearTimeout(slowTimer);
      window.clearTimeout(hardTimer);
    };
  }, [isLoading, slowThresholdMs, hardLimitMs, onHardTimeout]);

  return { isSlow, didTimeout };
}
