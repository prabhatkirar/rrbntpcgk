import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, Eye, EyeOff, CheckCircle2, Info, ExternalLink } from 'lucide-react';
import type { VisualDiagramSpec, HotspotPin } from '../types/gk';
import { fetchWikiMediaCached, type WikiMediaResult } from '../lib/offlineCache';
import { RichFactText } from './RichFactText';
import { RealTerrainMap } from './atlas/RealTerrainMap';
import { ThreeDScienceStage } from './atlas/ThreeDScienceStage';

interface Props {
  diagram: VisualDiagramSpec;
  theme?: 'light' | 'dark';
  quizMode?: boolean;
  onToggleQuizMode?: () => void;
  onMarkStudied?: (diagramId: string) => void;
  isStudied?: boolean;
}

const TEMPLATE_WIKI_QUERY: Partial<Record<VisualDiagramSpec['svgTemplate'], string>> = {
  heart: 'Human heart',
  brain: 'Human brain',
  cell: 'Eukaryotic cell',
  parliament: 'Parliament of India',
  rights_matrix: 'Constitution of India',
  periodic_trends: 'Periodic table',
  freedom_timeline: 'Indian independence movement',
};

function drawCanvasBackdrop(
  canvas: HTMLCanvasElement,
  template: VisualDiagramSpec['svgTemplate'],
  isDark: boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Clean atmospheric backdrop
  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (isDark) {
    grad.addColorStop(0, '#09152b');
    grad.addColorStop(1, '#0d1e3a');
  } else {
    grad.addColorStop(0, '#eef4fb');
    grad.addColorStop(1, '#dfe9f6');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle coordinate grid
  ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(29, 78, 216, 0.10)';
  ctx.lineWidth = 1;
  for (let x = 40; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 40; y < h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.save();
  if (template === 'freedom_timeline') {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(60, h / 2);
    ctx.lineTo(w - 60, h / 2);
    ctx.stroke();
    [100, 220, 340, 460, 580, 700].forEach((x) => {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(x, h / 2, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (template === 'rights_matrix') {
    const colors = ['#1d4ed8', '#0284c7', '#0369a1', '#047857', '#b45309', '#b91c1c'];
    colors.forEach((col, i) => {
      const colIdx = i % 3;
      const rowIdx = Math.floor(i / 3);
      const bx = 55 + colIdx * 235;
      const by = 52 + rowIdx * 190;
      ctx.fillStyle = `${col}22`;
      ctx.strokeStyle = `${col}88`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, 210, 150, 14);
      ctx.fill();
      ctx.stroke();
    });
  } else if (template === 'parliament') {
    ctx.strokeStyle = '#1d4ed8';
    ctx.fillStyle = 'rgba(29, 78, 216, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(255, 45, 290, 82, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(75, 210, 260, 106, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(465, 210, 260, 106, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(190, 348, 420, 70, 12);
    ctx.fill();
    ctx.stroke();
  } else if (template === 'periodic_trends') {
    const blocks = [
      { x: 55, y: 70, w: 90, h: 250, c: '#1d4ed8', t: 's-Block' },
      { x: 160, y: 160, w: 320, h: 160, c: '#6d28d9', t: 'd-Block' },
      { x: 495, y: 70, w: 150, h: 250, c: '#047857', t: 'p-Block' },
      { x: 660, y: 70, w: 85, h: 250, c: '#b45309', t: 'Gr 18' },
      { x: 180, y: 348, w: 440, h: 62, c: '#be185d', t: 'f-Block (Lanthanides & Actinides)' },
    ];
    blocks.forEach((b) => {
      ctx.fillStyle = `${b.c}22`;
      ctx.strokeStyle = `${b.c}88`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(b.t, b.x + 12, b.y + 24);
    });
  }
  ctx.restore();
}

export const InteractiveHotspotDiagram: React.FC<Props> = ({
  diagram,
  theme,
  quizMode: externalQuiz,
  onToggleQuizMode,
  onMarkStudied,
  isStudied,
}) => {
  const [selectedPin, setSelectedPin] = useState<HotspotPin>(diagram.pins[0]);
  const [internalQuiz, setInternalQuiz] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [wikiPlate, setWikiPlate] = useState<WikiMediaResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const resolvedTheme: 'light' | 'dark' =
    theme ??
    (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light');

  const quizMode = externalQuiz ?? internalQuiz;
  const toggleQuiz = onToggleQuizMode ?? (() => setInternalQuiz((v) => !v));

  const template = diagram.svgTemplate;
  const isRealMapTemplate = template === 'india_rivers' || template === 'indus_sites';
  const isThreeDTemplate =
    template === 'solar_system' || template === 'atmosphere' || template === 'optics_lenses';

  useEffect(() => {
    setSelectedPin(diagram.pins[0]);
    setRevealedIds({});
  }, [diagram]);

  // Fetch Wikimedia plate for anatomy/science/polity/timeline templates
  useEffect(() => {
    if (isRealMapTemplate || isThreeDTemplate) {
      setWikiPlate(null);
      return;
    }
    const query = TEMPLATE_WIKI_QUERY[template];
    if (!query) return;
    let active = true;
    void fetchWikiMediaCached(query, 'en', `plate_${template}`).then((res) => {
      if (active) setWikiPlate(res);
    });
    return () => {
      active = false;
    };
  }, [template, isRealMapTemplate, isThreeDTemplate]);

  // Draw HTML5 Canvas backdrop grid for non-map, non-3D templates
  useEffect(() => {
    if (isRealMapTemplate || isThreeDTemplate) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawCanvasBackdrop(canvas, template, resolvedTheme === 'dark');
  }, [template, resolvedTheme, isRealMapTemplate, isThreeDTemplate]);

  const pinInspectorAndIndex = (
    <div className="space-y-3">
      {selectedPin && (
        <div className="paper-flashcard rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md accent-btn font-mono-num text-xs font-bold flex items-center justify-center shrink-0">
              {selectedPin.num}
            </span>
            <h5 className="font-display font-bold text-sm leading-snug text-slate-950">
              {quizMode && !revealedIds[selectedPin.id] ? (
                <span className="inline-flex items-center gap-1.5 text-amber-700">
                  <HelpCircle className="w-4 h-4" /> Recall first, then click to reveal
                </span>
              ) : (
                selectedPin.label
              )}
            </h5>
          </div>
          {(!quizMode || revealedIds[selectedPin.id]) && (
            <div className="text-sm font-hindi leading-relaxed text-slate-800">
              <RichFactText text={selectedPin.fact} />
            </div>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          <Info className="w-3.5 h-3.5" />
          All Pin Points ({diagram.pins.length})
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {diagram.pins.map((pin) => {
            const active = selectedPin?.id === pin.id;
            const hidden = quizMode && !revealedIds[pin.id];
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => {
                  setSelectedPin(pin);
                  if (quizMode) {
                    setRevealedIds((prev) => ({ ...prev, [pin.id]: true }));
                  }
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                  active
                    ? 'accent-soft-badge font-semibold'
                    : 'atlas-surface-alt hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="font-mono-num font-bold text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-100 shrink-0">
                  #{pin.num}
                </span>
                <span className="truncate">
                  {hidden ? `Hotspot #${pin.num} (Reveal)` : pin.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="atlas-surface rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="font-display font-bold text-base sm:text-lg text-[var(--ink-primary)]">
            {diagram.title}
          </h4>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">{diagram.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleQuiz}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              quizMode
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-300'
                : 'atlas-surface-alt border-[var(--border-subtle)] text-[var(--ink-secondary)]'
            }`}
          >
            {quizMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {quizMode ? 'Labels Hidden (Quiz Active)' : 'Hide Labels (?) Quiz'}
          </button>

          {onMarkStudied && (
            <button
              type="button"
              onClick={() => onMarkStudied(diagram.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                isStudied
                  ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                  : 'accent-btn'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isStudied ? 'Diagram Mastered' : 'Mark Studied'}
            </button>
          )}
        </div>
      </div>

      {/* Mode 1: Real MapLibre GL Map (india_rivers / indus_sites) */}
      {isRealMapTemplate && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8">
            <RealTerrainMap
              theme={resolvedTheme}
              activeLayerPreset={
                template === 'india_rivers' ? 'india_rivers_dams' : 'history_sites'
              }
              focusCoords={
                template === 'india_rivers'
                  ? { lat: 23.0, lng: 81.5, zoom: 4.2 }
                  : { lat: 26.8, lng: 70.5, zoom: 4.9 }
              }
            />
          </div>
          <div className="lg:col-span-4">{pinInspectorAndIndex}</div>
        </div>
      )}

      {/* Mode 2: Real Three.js 3D Science Scene (solar_system / atmosphere / optics_lenses) */}
      {isThreeDTemplate && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8">
            <ThreeDScienceStage
              sceneId={template === 'optics_lenses' ? 'optics_bench' : template}
              theme={resolvedTheme}
            />
          </div>
          <div className="lg:col-span-4">{pinInspectorAndIndex}</div>
        </div>
      )}

      {/* Mode 3: High-Res Wikimedia Plate + HTML5 Canvas Structural Layer + Positioned HTML Pins (ZERO SVG) */}
      {!isRealMapTemplate && !isThreeDTemplate && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 relative rounded-xl atlas-surface-alt overflow-hidden border border-[var(--border-subtle)] min-h-[320px] sm:min-h-[380px]">
            <canvas
              ref={canvasRef}
              width={800}
              height={460}
              className="w-full h-full block object-cover"
              aria-label={diagram.title}
            />

            {wikiPlate?.thumbnailUrl && (
              <img
                src={wikiPlate.highResUrl || wikiPlate.thumbnailUrl}
                alt={wikiPlate.title || diagram.title}
                className="absolute inset-0 w-full h-full object-contain bg-[#090B11]/95"
              />
            )}

            {/* Dark scrim for crisp HTML hotspot pin legibility */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/20" />

            {/* HTML/CSS Positioned Hotspot Buttons */}
            {diagram.pins.map((pin) => {
              const isSelected = selectedPin?.id === pin.id;
              const isHidden = quizMode && !revealedIds[pin.id];
              const clampedX = Math.min(86, Math.max(14, pin.x));
              const clampedY = Math.min(86, Math.max(12, pin.y));
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => {
                    setSelectedPin(pin);
                    if (quizMode) {
                      setRevealedIds((prev) => ({ ...prev, [pin.id]: true }));
                    }
                  }}
                  style={{ left: `${clampedX}%`, top: `${clampedY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-bold shadow-lg border transition-transform cursor-pointer max-w-[165px] ${
                    isSelected
                      ? 'accent-btn border-amber-300 scale-105'
                      : 'bg-slate-950/90 text-slate-100 border-white/25 hover:scale-105'
                  }`}
                >
                  <span className="w-4 h-4 rounded bg-rose-500/20 text-rose-200 font-mono-num text-[10px] flex items-center justify-center shrink-0">
                    {pin.num}
                  </span>
                  <span className="truncate">
                    {isHidden ? '?' : pin.label}
                  </span>
                </button>
              );
            })}

            {wikiPlate?.pageUrl && (
              <a
                href={wikiPlate.pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-950/80 text-slate-200 text-[10px] hover:text-cyan-300"
              >
                {wikiPlate.attribution}
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </div>

          <div className="lg:col-span-5">{pinInspectorAndIndex}</div>
        </div>
      )}
    </div>
  );
};

export const SvgHotspotDiagram = InteractiveHotspotDiagram;
