'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebounce } from '@/hooks/use-debounce';
import {
  MedicineService,
  type MedicineSuggestion,
} from '@/lib/api/services/medicine.service';
import { cn } from '@/lib/utils';
import { Pill, Search, X } from 'lucide-react';

interface MedicationAutocompleteProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onSelect: (suggestion: MedicineSuggestion) => void;
  onEnterKey?: () => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  showSearchIcon?: boolean;
  showClearButton?: boolean;
  debounceMs?: number;
}

export function MedicationAutocomplete({
  id,
  value,
  onChange,
  onSelect,
  onEnterKey,
  placeholder = 'Search medication...',
  className,
  inputClassName,
  showSearchIcon = false,
  showClearButton = false,
  debounceMs = 250,
}: MedicationAutocompleteProps) {
  const debouncedQuery = useDebounce(value, debounceMs);
  const [suggestions, setSuggestions] = useState<MedicineSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const suppressFetchRef = useRef(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (suppressFetchRef.current) {
      suppressFetchRef.current = false;
      return;
    }

    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    let active = true;

    const loadSuggestions = async () => {
      setIsLoading(true);
      try {
        const items = await MedicineService.autocomplete(trimmed, 6);
        if (!active) return;
        setSuggestions(items);
        setHighlightedIndex(-1);
      } catch {
        if (active) setSuggestions([]);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadSuggestions();
    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const handleChoose = (item: MedicineSuggestion) => {
    suppressFetchRef.current = true;
    onSelect(item);
    setSuggestions([]);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      if (!isOpen && suggestions.length > 0) setIsOpen(true);
      e.preventDefault();
      setHighlightedIndex((prev) =>
        suggestions.length ? (prev + 1) % suggestions.length : -1
      );
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        suggestions.length
          ? prev <= 0
            ? suggestions.length - 1
            : prev - 1
          : -1
      );
      return;
    }

    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }

    if (e.key === 'Enter') {
      if (isOpen && highlightedIndex >= 0 && suggestions[highlightedIndex]) {
        e.preventDefault();
        handleChoose(suggestions[highlightedIndex]);
        return;
      }
      if (onEnterKey) {
        e.preventDefault();
        setIsOpen(false);
        onEnterKey();
      }
    }
  };

  const showDropdown =
    isOpen && value.trim().length >= 2 && (isLoading || suggestions.length > 0);

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      {showSearchIcon && (
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      )}
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-autocomplete="list"
        onFocus={() => {
          if (value.trim().length >= 2) setIsOpen(true);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          showSearchIcon && 'pl-10',
          showClearButton && value && 'pr-9',
          inputClassName
        )}
      />

      {showClearButton && value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            setSuggestions([]);
            setIsOpen(false);
          }}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {showDropdown && (
        <div
          role="listbox"
          className="clinical-surface absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl p-1.5 shadow-elevated"
        >
          {isLoading ? (
            <div className="space-y-1.5 p-2">
              <Skeleton className="h-8 w-full rounded-lg" />
              <Skeleton className="h-8 w-5/6 rounded-lg" />
            </div>
          ) : (
            suggestions.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={highlightedIndex === idx}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleChoose(item);
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors',
                  highlightedIndex === idx
                    ? 'bg-primary-soft text-primary'
                    : 'hover:bg-secondary'
                )}
              >
                <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                  <Pill className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                  {item.primaryClass}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
