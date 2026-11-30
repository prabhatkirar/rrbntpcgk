import React from 'react';
import { WifiOff, CloudCheck } from 'lucide-react';

interface Props {
  isOnline: boolean;
  prewarmed: boolean;
}

export const OfflineIndicator: React.FC<Props> = ({ isOnline, prewarmed }) => {
  if (isOnline) return null;

  return (
    <div className="no-print border-b border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200 px-4 py-2 text-xs font-medium flex items-center justify-center gap-2">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        Offline Mode Active — All 3,560 PYQs, Mind-Maps, PPT Decks &amp; Practice data are cached locally.
      </span>
      {prewarmed && (
        <span className="inline-flex items-center gap-1 font-mono-num text-[11px] opacity-80">
          <CloudCheck className="w-3.5 h-3.5" /> Cached
        </span>
      )}
    </div>
  );
};
