import { useEffect, useRef, useState } from 'react';

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface UseStudyTimerOptions {
  baseSecondsToday: number;
  onFlushSeconds: (deltaSeconds: number, dateKey: string) => void;
}

/**
 * Automatic 1-second active study timer:
 * Counts ONLY when document.visibilityState === 'visible' AND user interacted within 90s.
 * Batches persistence every 15s and flushes on visibility change / pagehide / unmount.
 */
export function useStudyTimer({ baseSecondsToday, onFlushSeconds }: UseStudyTimerOptions) {
  const [liveDelta, setLiveDelta] = useState(0);
  const pendingRef = useRef(0);
  const lastActivityRef = useRef(Date.now());
  const dateRef = useRef(getTodayKey());
  const flushCbRef = useRef(onFlushSeconds);
  flushCbRef.current = onFlushSeconds;

  useEffect(() => {
    setLiveDelta(0);
    pendingRef.current = 0;
  }, [baseSecondsToday]);

  useEffect(() => {
    const markActive = () => {
      lastActivityRef.current = Date.now();
    };

    const flush = () => {
      if (pendingRef.current > 0) {
        const delta = pendingRef.current;
        pendingRef.current = 0;
        setLiveDelta(0);
        flushCbRef.current(delta, dateRef.current);
      }
    };

    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'mousemove',
      'keydown',
      'scroll',
      'touchstart',
    ];
    for (const ev of events) {
      window.addEventListener(ev, markActive, { passive: true });
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flush();
      } else {
        markActive();
      }
    };

    const handlePageHide = () => {
      flush();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    const tick = window.setInterval(() => {
      const today = getTodayKey();
      if (today !== dateRef.current) {
        flush();
        dateRef.current = today;
      }
      const isVisible = document.visibilityState === 'visible';
      const isRecentlyActive = Date.now() - lastActivityRef.current <= 90_000;
      if (isVisible && isRecentlyActive) {
        pendingRef.current += 1;
        setLiveDelta((d) => d + 1);
        if (pendingRef.current >= 15) {
          flush();
        }
      }
    }, 1000);

    return () => {
      window.clearInterval(tick);
      flush();
      for (const ev of events) {
        window.removeEventListener(ev, markActive);
      }
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  return {
    liveSecondsToday: baseSecondsToday + liveDelta,
    isTracking: document.visibilityState === 'visible',
  };
}
