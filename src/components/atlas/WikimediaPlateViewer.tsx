import React, { useEffect, useState } from 'react';
import {
  Search,
  Maximize2,
  X,
  ExternalLink,
  SlidersHorizontal,
  EyeOff,
  Eye,
  BookOpen,
  ImageOff,
} from 'lucide-react';
import { fetchWikiMediaCached, type WikiMediaResult } from '../../lib/offlineCache';

interface Props {
  visualId?: string;
  secondaryVisualId?: string;
  wikiQuery: string;
  secondaryWikiQuery?: string;
  titleHi: string;
  quizBlur?: boolean;
  onImageReady?: (hasImage: boolean) => void;
}

export const WikimediaPlateViewer: React.FC<Props> = ({
  visualId,
  secondaryVisualId,
  wikiQuery,
  secondaryWikiQuery,
  titleHi,
  quizBlur = false,
  onImageReady,
}) => {
  const [primary, setPrimary] = useState<WikiMediaResult | null>(null);
  const [secondary, setSecondary] = useState<WikiMediaResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const [loupeOn, setLoupeOn] = useState(false);
  const [loupePos, setLoupePos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 50,
    y: 50,
    visible: false,
  });
  const [curtainOn, setCurtainOn] = useState(false);
  const [curtainPct, setCurtainPct] = useState(50);
  const [revealedQuiz, setRevealedQuiz] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [wikiDrawerOpen, setWikiDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveImgIdx(0);
    setRevealedQuiz(false);
    setCurtainOn(false);

    Promise.all([
      fetchWikiMediaCached(wikiQuery, 'hi', visualId),
      secondaryWikiQuery
        ? fetchWikiMediaCached(secondaryWikiQuery, 'hi', secondaryVisualId)
        : Promise.resolve(null),
    ]).then(([pRes, sRes]) => {
      if (!active) return;
      setPrimary(pRes);
      setSecondary(sRes);
      setLoading(false);
      onImageReady?.(Boolean(pRes?.highResUrl || pRes?.thumbnailUrl));
    });

    return () => {
      active = false;
    };
  }, [wikiQuery, secondaryWikiQuery, visualId, secondaryVisualId]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const galleryList: { url: string; caption?: string }[] = [];
  if (primary?.highResUrl || primary?.thumbnailUrl) {
    galleryList.push({
      url: primary.highResUrl || primary.thumbnailUrl!,
      caption: primary.title,
    });
  }
  for (const g of primary?.galleryImages || []) {
    if (!galleryList.some((x) => x.url === g.url)) {
      galleryList.push(g);
    }
  }

  const activeImage = galleryList[activeImgIdx] || galleryList[0] || null;
  const secondaryImgUrl = secondary?.highResUrl || secondary?.thumbnailUrl || null;
  const isBlurred = quizBlur && !revealedQuiz;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!loupeOn) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupePos({ x, y, visible: true });
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="atlas-surface-alt rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 border border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLoupeOn((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              loupeOn ? 'accent-btn' : 'atlas-surface'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            2.5× Magnifier Loupe
          </button>

          {secondaryImgUrl && (
            <button
              type="button"
              onClick={() => setCurtainOn((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                curtainOn ? 'bg-amber-600 text-slate-50' : 'atlas-surface'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Before / After Compare
            </button>
          )}

          <button
            type="button"
            onClick={() => setWikiDrawerOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              wikiDrawerOpen ? 'bg-emerald-600 text-slate-50' : 'atlas-surface'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Wikipedia Summary
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {quizBlur && (
            <button
              type="button"
              onClick={() => setRevealedQuiz((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold cursor-pointer"
            >
              {revealedQuiz ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {revealedQuiz ? 'Hide Title' : 'Reveal Title'}
            </button>
          )}
          {activeImage && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg atlas-surface text-xs font-bold cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Cinema View (F)
            </button>
          )}
        </div>
      </div>

      {/* Main High-Res Image Stage */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setLoupePos((p) => ({ ...p, visible: false }))}
        className={`relative rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-slate-950 min-h-[320px] sm:min-h-[400px] flex items-center justify-center ${
          loupeOn ? 'cursor-crosshair' : ''
        }`}
      >
        {loading ? (
          <div className="p-8 text-center space-y-2 text-slate-300 text-xs font-medium">
            Loading high-resolution Wikimedia plate...
          </div>
        ) : activeImage ? (
          <>
            <img
              src={activeImage.url}
              alt={titleHi}
              className={`w-full max-h-[450px] object-contain select-none transition-all ${
                isBlurred ? 'blur-md scale-105' : ''
              }`}
              referrerPolicy="no-referrer"
            />

            {/* Before/After Curtain Image Overlay */}
            {curtainOn && secondaryImgUrl && (
              <>
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none border-r-2 border-amber-400"
                  style={{ width: `${curtainPct}%` }}
                >
                  <img
                    src={secondaryImgUrl}
                    alt={secondary?.title || 'Comparison'}
                    className="w-full h-full object-contain bg-slate-950"
                    style={{ maxWidth: 'none' }}
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-slate-950/85 text-amber-300 text-[11px] font-bold">
                    {secondary?.title}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={curtainPct}
                  onChange={(e) => setCurtainPct(Number(e.target.value))}
                  aria-label="Before and after image compare"
                  className="absolute bottom-3 left-4 right-4 z-20 accent-amber-400 cursor-ew-resize"
                />
              </>
            )}

            {/* 2.5x Magnifier Loupe Lens */}
            {loupeOn && loupePos.visible && (
              <div
                className="pointer-events-none absolute w-40 h-40 rounded-full border border-cyan-300 shadow-2xl z-30"
                style={{
                  left: `calc(${loupePos.x}% - 80px)`,
                  top: `calc(${loupePos.y}% - 80px)`,
                  backgroundImage: `url(${activeImage.url})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '250%',
                  backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
                }}
              />
            )}

            {/* Caption & Attribution */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-3 flex items-end justify-between gap-2 text-slate-100">
              <div className={`text-xs font-hindi ${isBlurred ? 'blur-sm select-none' : ''}`}>
                <div className="font-bold">{activeImage.caption || primary?.title}</div>
                <div className="text-[10px] text-slate-300">{primary?.attribution}</div>
              </div>
              {primary?.pageUrl && !isBlurred && (
                <a
                  href={primary.pageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800/80 hover:bg-slate-700 text-[10px] font-semibold text-cyan-300 shrink-0"
                >
                  Wikipedia <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </>
        ) : (
          <div className="p-8 text-center space-y-2 text-slate-300 max-w-sm">
            <ImageOff className="w-8 h-8 mx-auto text-slate-400" />
            <div className="font-display font-bold text-sm">{titleHi}</div>
            <p className="text-xs text-slate-400">
              {primary?.summary ||
                'Wikimedia image is not cached offline yet — review the high-yield exam facts and memory hook below.'}
            </p>
          </div>
        )}
      </div>

      {/* Multi-Image Wikimedia Filmstrip */}
      {galleryList.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {galleryList.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setActiveImgIdx(i)}
              className={`relative w-20 h-14 rounded-lg overflow-hidden border shrink-0 cursor-pointer ${
                i === activeImgIdx ? 'border-[var(--accent-primary)]' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img.url}
                alt={img.caption || `Gallery ${i + 1}`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </button>
          ))}
        </div>
      )}

      {/* Deep-Dive Wikipedia Summary Drawer */}
      {wikiDrawerOpen && primary && (
        <div className="paper-flashcard rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display font-bold text-sm text-slate-950">
              Wikipedia Verified Summary: {primary.title}
            </h4>
            <button
              type="button"
              onClick={() => setWikiDrawerOpen(false)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="font-hindi text-xs text-slate-800 leading-relaxed">{primary.summary}</p>
        </div>
      )}

      {/* Cinema Fullscreen Lightbox */}
      {lightboxOpen && activeImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col p-4 sm:p-6">
          <div className="flex items-center justify-between text-slate-100 pb-3">
            <div className="font-hindi font-bold text-sm sm:text-base truncate">
              {titleHi} — {activeImage.caption || primary?.title}
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <img
              src={activeImage.url}
              alt={titleHi}
              className="max-w-full max-h-full object-contain rounded-xl"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
