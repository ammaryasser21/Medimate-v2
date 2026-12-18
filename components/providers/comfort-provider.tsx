'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface ComfortSettings {
  comfortText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
}

interface ComfortContextValue extends ComfortSettings {
  toggleComfortText: () => void;
  toggleHighContrast: () => void;
  toggleReduceMotion: () => void;
  resetComfort: () => void;
  activeCount: number;
}

const STORAGE_KEY = 'medimate_comfort_settings_v1';

const DEFAULT_SETTINGS: ComfortSettings = {
  comfortText: false,
  highContrast: false,
  reduceMotion: false,
};

const ComfortContext = createContext<ComfortContextValue>({
  ...DEFAULT_SETTINGS,
  toggleComfortText: () => {},
  toggleHighContrast: () => {},
  toggleReduceMotion: () => {},
  resetComfort: () => {},
  activeCount: 0,
});

export function ComfortProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ComfortSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ComfortSettings>;
        setSettings({
          comfortText: Boolean(parsed.comfortText),
          highContrast: Boolean(parsed.highContrast),
          reduceMotion: Boolean(parsed.reduceMotion),
        });
      }
    } catch {
      // Ignore invalid local storage data
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.classList.toggle('comfort-text', settings.comfortText);
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('reduce-motion', settings.reduceMotion);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings, hydrated]);

  const activeCount =
    Number(settings.comfortText) +
    Number(settings.highContrast) +
    Number(settings.reduceMotion);

  const value: ComfortContextValue = {
    ...settings,
    activeCount,
    toggleComfortText: () =>
      setSettings((s) => ({ ...s, comfortText: !s.comfortText })),
    toggleHighContrast: () =>
      setSettings((s) => ({ ...s, highContrast: !s.highContrast })),
    toggleReduceMotion: () =>
      setSettings((s) => ({ ...s, reduceMotion: !s.reduceMotion })),
    resetComfort: () => setSettings(DEFAULT_SETTINGS),
  };

  return (
    <ComfortContext.Provider value={value}>{children}</ComfortContext.Provider>
  );
}

export function useComfort() {
  return useContext(ComfortContext);
}
