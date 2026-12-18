'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MedicalIconProps } from '@/components/icons/medical-icons';
import { CLINICAL_ROUTES } from '@/components/layout/navigation-config';
import { SampleDataChip } from '@/components/shared/sample-data-chip';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description: string;
  icon: ComponentType<MedicalIconProps>;
  actions?: ReactNode;
  showToolSwitcher?: boolean;
  showSampleChip?: boolean;
}

const TAB_FADE_MARGIN_PX = 18;
const TAB_GAP_PX = 6;

export function PageHeader({
  title,
  description,
  icon: Icon,
  actions,
  showToolSwitcher = true,
  showSampleChip = true,
}: PageHeaderProps) {
  const pathname = usePathname();
  const outerRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [restingWidth, setRestingWidth] = useState<number | null>(null);
  const [hasMoreEnd, setHasMoreEnd] = useState(false);
  const [isRtl, setIsRtl] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const scrolled = Math.abs(el.scrollLeft);
    setHasMoreEnd(maxScroll > 2 && scrolled < maxScroll - 2);
  }, []);

  const measureStrip = useCallback(() => {
    const outer = outerRef.current;
    const nav = stripRef.current;
    if (!outer || !nav) return;

    const dir = window.getComputedStyle(nav).direction === 'rtl';
    setIsRtl(dir);

    const availableWidth = outer.clientWidth;
    if (availableWidth <= 0) return;

    const tabs = tabRefs.current.filter(
      (node): node is HTMLAnchorElement => node !== null
    );
    if (tabs.length === 0) return;

    const widths = tabs.map((tab) => Math.ceil(tab.getBoundingClientRect().width));
    const totalWidth =
      widths.reduce((sum, w) => sum + w, 0) + TAB_GAP_PX * (widths.length - 1);

    if (totalWidth <= availableWidth) {
      setRestingWidth(null);
      setHasMoreEnd(false);
      return;
    }

    const activeIdx = Math.max(
      0,
      CLINICAL_ROUTES.findIndex((route) => route.href === pathname)
    );

    // Check if the active tab fits within the initial screenful starting from tab 0
    let prefixThroughActive = 0;
    for (let i = 0; i <= activeIdx; i += 1) {
      prefixThroughActive += widths[i] + (i > 0 ? TAB_GAP_PX : 0);
    }

    const startIdx =
      prefixThroughActive <= availableWidth - TAB_FADE_MARGIN_PX ? 0 : activeIdx;

    // Fit as many whole tabs as possible from startIdx without slicing the next tab's text
    let used = 0;
    let lastFitIdx = startIdx;
    for (let i = startIdx; i < widths.length; i += 1) {
      const nextUsed = used + widths[i] + (i > startIdx ? TAB_GAP_PX : 0);
      if (nextUsed <= availableWidth - TAB_FADE_MARGIN_PX) {
        used = nextUsed;
        lastFitIdx = i;
      } else {
        if (i === startIdx) {
          used = Math.min(availableWidth, widths[i]);
          lastFitIdx = i;
        }
        break;
      }
    }

    const hasTrailingTabs = lastFitIdx < widths.length - 1;
    const nextWidth = hasTrailingTabs
      ? Math.min(availableWidth, used + TAB_FADE_MARGIN_PX)
      : null;

    setRestingWidth(nextWidth);

    // Scroll active tab cleanly to the start edge when it sits beyond the first fold
    if (startIdx > 0 && tabs[startIdx]) {
      let offset = 0;
      for (let i = 0; i < startIdx; i += 1) {
        offset += widths[i] + TAB_GAP_PX;
      }
      nav.scrollLeft = dir ? -offset : offset;
    } else if (nav.scrollLeft === 0) {
      // Ensure scroll indicators reflect initial position
      nav.scrollLeft = 0;
    }

    requestAnimationFrame(updateScrollState);
  }, [pathname, updateScrollState]);

  useEffect(() => {
    if (!showToolSwitcher) return;

    measureStrip();

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measureStrip())
        : null;
    if (observer && outerRef.current) {
      observer.observe(outerRef.current);
    }

    const dirObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => measureStrip())
        : null;
    if (dirObserver) {
      dirObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['dir'],
      });
    }

    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureStrip();
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      dirObserver?.disconnect();
    };
  }, [showToolSwitcher, measureStrip]);

  useEffect(() => {
    updateScrollState();
  }, [restingWidth, updateScrollState]);

  const scrollTabFullyIntoView = useCallback(
    (tabEl: HTMLAnchorElement) => {
      const nav = stripRef.current;
      if (!nav) return;
      const navRect = nav.getBoundingClientRect();
      const tabRect = tabEl.getBoundingClientRect();
      const fadePad = 36;

      if (!isRtl) {
        if (tabRect.left < navRect.left) {
          nav.scrollBy({
            left: tabRect.left - navRect.left,
            behavior: 'smooth',
          });
        } else if (tabRect.right > navRect.right - fadePad) {
          nav.scrollBy({
            left: tabRect.right - (navRect.right - fadePad),
            behavior: 'smooth',
          });
        }
      } else {
        if (tabRect.right > navRect.right) {
          nav.scrollBy({
            left: tabRect.right - navRect.right,
            behavior: 'smooth',
          });
        } else if (tabRect.left < navRect.left + fadePad) {
          nav.scrollBy({
            left: tabRect.left - (navRect.left + fadePad),
            behavior: 'smooth',
          });
        }
      }
    },
    [isRtl]
  );

  const handleTabKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const tabs = tabRefs.current.filter(
      (node): node is HTMLAnchorElement => node !== null
    );
    if (tabs.length === 0) return;

    const currentIdx = tabs.findIndex((tab) => tab === document.activeElement);
    if (currentIdx === -1) return;

    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIdx = isRtl
        ? (currentIdx - 1 + tabs.length) % tabs.length
        : (currentIdx + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIdx = isRtl
        ? (currentIdx + 1) % tabs.length
        : (currentIdx - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = tabs.length - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      const target = tabs[nextIdx];
      target.focus();
      scrollTabFullyIntoView(target);
    }
  };

  return (
    <div className="mb-6 space-y-4 border-b border-border pb-5 sm:mb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Icon size={22} />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              {showSampleChip && <SampleDataChip />}
            </div>
            <p className="max-w-2xl text-[15px] leading-[1.6] text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>

      {showToolSwitcher && (
        <div ref={outerRef} className="no-print w-full pt-1">
          <div
            className="relative"
            style={
              restingWidth !== null
                ? { maxWidth: `${restingWidth}px` }
                : undefined
            }
          >
            <nav
              ref={stripRef}
              aria-label="Clinical tools"
              onScroll={updateScrollState}
              onKeyDown={handleTabKeyDown}
              className="-my-1 flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none [scroll-snap-type:x_mandatory] [-webkit-overflow-scrolling:touch]"
            >
              {CLINICAL_ROUTES.map((route, idx) => {
                const active = pathname === route.href;
                return (
                  <Link
                    key={route.href}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    href={route.href}
                    aria-current={active ? 'page' : undefined}
                    onFocus={(e) => scrollTabFullyIntoView(e.currentTarget)}
                    className={cn(
                      'max-w-full flex-none overflow-hidden text-ellipsis whitespace-nowrap rounded-full border px-3 py-1 text-[13px] font-medium transition-colors [scroll-snap-align:start]',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                    )}
                  >
                    {route.label}
                  </Link>
                );
              })}
            </nav>

            {hasMoreEnd && (
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-y-0 w-8',
                  isRtl
                    ? 'left-0 bg-gradient-to-r from-background via-background/85 to-transparent'
                    : 'right-0 bg-gradient-to-l from-background via-background/85 to-transparent'
                )}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
