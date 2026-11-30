import React from 'react';
import { X, FileDown, CheckCircle2, BookOpen, Library, FileText } from 'lucide-react';
import type { GkDatasetMeta } from '../types/gk';

interface Props {
  open: boolean;
  onClose: () => void;
  meta: GkDatasetMeta | null;
}

export const SourcePdfsModal: React.FC<Props> = ({ open, onClose, meta }) => {
  if (!open || !meta) return null;

  const pyqBooks = meta.sourceBooks.filter((b) => b.role !== 'book');
  const refBooks = meta.sourceBooks.filter((b) => b.role === 'book');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label="Official Source Compilations & Reference Books"
    >
      <div className="atlas-surface w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-[var(--border-strong)]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[var(--accent-primary)]" />
            <div>
              <h3 className="font-display font-bold text-base">
                Source Compilations &amp; Reference Library Audit
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                {pyqBooks.length} Official PYQ Banks ({meta.totalQuestions.toLocaleString()} PYQs) +{' '}
                {refBooks.length} Reference GK/GS Books · Offline Accessible
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[78vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="atlas-surface-alt rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Verified PYQs
              </div>
              <div className="font-mono-num text-xl font-bold mt-0.5 text-[var(--accent-primary)]">
                {meta.totalQuestions.toLocaleString()}
              </div>
            </div>
            <div className="atlas-surface-alt rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                2025–26 ({meta.sets2025} Shifts)
              </div>
              <div className="font-mono-num text-xl font-bold mt-0.5">
                {meta.count2025.toLocaleString()}
              </div>
            </div>
            <div className="atlas-surface-alt rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                2024 CBT-1 ({meta.sets2024} Shifts)
              </div>
              <div className="font-mono-num text-xl font-bold mt-0.5">
                {meta.count2024.toLocaleString()}
              </div>
            </div>
            <div className="atlas-surface-alt rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Total PDFs
              </div>
              <div className="font-mono-num text-xl font-bold mt-0.5 text-emerald-600 dark:text-emerald-400">
                {meta.sourceBooks.length} PDFs
              </div>
            </div>
          </div>

          {/* Section 1: Official PYQ Compilations */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              <FileText className="w-4 h-4" />
              Official PYQ Compilations ({pyqBooks.length} PDFs)
            </div>
            {pyqBooks.map((book) => (
              <div
                key={book.id}
                className="atlas-surface-alt rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-semibold text-sm">{book.title}</span>
                    {book.pages ? (
                      <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded accent-soft-badge">
                        {book.pages}p · {book.sizeMB} MB
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] pl-6">{book.subtitle}</p>
                </div>
                <a
                  href={book.filePath}
                  download
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg accent-btn text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <FileDown className="w-4 h-4" />
                  Open / Download PDF
                </a>
              </div>
            ))}
          </div>

          {/* Section 2: Reference GK/GS Books */}
          {refBooks.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <Library className="w-4 h-4" />
                Reference GK/GS Books ({refBooks.length} Books)
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {refBooks.map((book) => (
                  <div
                    key={book.id}
                    className="atlas-surface-alt rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="font-semibold text-sm">{book.title}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pl-6 text-xs text-[var(--ink-secondary)]">
                        <span>{book.subtitle}</span>
                        {book.pages ? (
                          <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                            {book.pages} pages · {book.sizeMB} MB
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <a
                      href={book.filePath}
                      download
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg atlas-surface border border-[var(--border-strong)] text-xs font-semibold hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap shrink-0"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      Download PDF
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-xs text-[var(--ink-secondary)] leading-relaxed pt-1 border-t border-[var(--border-subtle)]">
            All {meta.totalQuestions.toLocaleString()} questions across {meta.sets2025 + meta.sets2024} official shifts ({meta.sets2025} shifts in 2025 and {meta.sets2024} shifts in 2024) plus structured notes from all {refBooks.length} reference books are integrated into this workspace. Excluded malformed entries: {meta.excluded.length}.
          </div>
        </div>
      </div>
    </div>
  );
};
