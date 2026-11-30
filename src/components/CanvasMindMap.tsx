import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { MindMapBranch, MindMapLeaf, SubjectMeta, TopicMeta } from '../types/gk';
import { RichFactText } from './RichFactText';

interface Props {
  topic: TopicMeta;
  subject?: SubjectMeta;
  centerTopic: string;
  centerEmoji: string;
  branches: MindMapBranch[];
  zoom: number;
  focusedBranchId: string | null;
  onFocusBranch: (branchId: string | null) => void;
  teacherStep: number;
  mindQuizMode: boolean;
  revealedLeafIds: Record<string, boolean>;
  onRevealLeaf: (leafId: string) => void;
  onInspectNode: (node: {
    title: string;
    detail: string;
    wikiQuery?: string;
    subBlockOrder?: number;
  }) => void;
}

export const CanvasMindMap: React.FC<Props> = ({
  topic,
  subject,
  centerTopic,
  centerEmoji,
  branches,
  zoom,
  focusedBranchId,
  onFocusBranch,
  teacherStep,
  mindQuizMode,
  revealedLeafIds,
  onRevealLeaf,
  onInspectNode,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hubRef = useRef<HTMLDivElement | null>(null);
  const branchRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragState = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [topic.id]);

  const drawConnectors = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const hub = hubRef.current;
    if (!container || !canvas || !hub) return;

    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Subtle blueprint grid dots on canvas
    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(29, 78, 216, 0.10)';
    for (let gx = 24; gx < w; gx += 32) {
      for (let gy = 24; gy < h; gy += 32) {
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    const hubRect = hub.getBoundingClientRect();
    const startX = (hubRect.left + hubRect.width / 2 - rect.left) / zoom;
    const startY = (hubRect.bottom - rect.top) / zoom;

    // Account for scale transform inside container
    ctx.save();
    ctx.scale(zoom, zoom);

    branches.forEach((branch, idx) => {
      if (idx >= teacherStep) return;
      const el = branchRefs.current[branch.id];
      if (!el) return;
      const bRect = el.getBoundingClientRect();
      const endX = (bRect.left + bRect.width / 2 - rect.left) / zoom;
      const endY = (bRect.top - rect.top) / zoom;

      const isDimmed = Boolean(focusedBranchId && focusedBranchId !== branch.id);
      const color = branch.color || subject?.accentLight || '#2563EB';

      ctx.save();
      ctx.globalAlpha = isDimmed ? 0.2 : 0.85;
      ctx.strokeStyle = color;
      ctx.lineWidth = focusedBranchId === branch.id ? 3.2 : 2.2;
      ctx.lineCap = 'round';

      const midY = startY + (endY - startY) * 0.52;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(startX, midY, endX, midY, endX, endY);
      ctx.stroke();

      // Anchor node dot at branch entry
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(endX, endY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  }, [branches, focusedBranchId, subject?.accentLight, teacherStep, zoom]);

  useEffect(() => {
    const raf = requestAnimationFrame(drawConnectors);
    const t = window.setTimeout(drawConnectors, 180);
    window.addEventListener('resize', drawConnectors);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener('resize', drawConnectors);
    };
  }, [drawConnectors, pan, revealedLeafIds]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    setPan({
      x: dragState.current.origX + (e.clientX - dragState.current.startX),
      y: dragState.current.origY + (e.clientY - dragState.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  return (
    <div
      className="xl:col-span-8 atlas-surface rounded-2xl p-4 sm:p-6 overflow-hidden relative select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ cursor: dragState.current.active ? 'grabbing' : 'grab' }}
    >
      <div className="no-print flex items-center justify-between text-[11px] text-[var(--ink-muted)] mb-3">
        <span>Interactive Mind-Map · Drag to pan · Click any branch to focus</span>
        {(pan.x !== 0 || pan.y !== 0) && (
          <button
            type="button"
            onClick={() => setPan({ x: 0, y: 0 })}
            className="px-2 py-0.5 rounded accent-soft-badge font-semibold cursor-pointer"
          >
            Center Map
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transformOrigin: 'top center',
        }}
        className="relative transition-transform duration-150 space-y-8 pb-4"
      >
        {/* HTML5 Canvas Connector Layer (Zero SVG) */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 w-full h-full z-0"
          aria-hidden="true"
        />

        {/* Center Hub Node */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div
            ref={hubRef}
            className="px-6 py-4 rounded-2xl border shadow-sm max-w-md atlas-surface"
            style={{
              borderColor: subject?.accentLight || '#EC4899',
            }}
          >
            <h3 className="font-display font-extrabold text-base sm:text-lg text-[var(--ink-primary)]">
              {centerTopic}
            </h3>
            <p className="font-hindi text-xs text-[var(--ink-secondary)] mt-1">
              {topic.storyArc}
            </p>
          </div>
        </div>

        {/* Branch Grid */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {branches.map((branch: MindMapBranch, bIdx: number) => {
            if (bIdx >= teacherStep) return null;
            const dimmed = focusedBranchId && focusedBranchId !== branch.id;
            return (
              <div
                key={branch.id}
                ref={(el) => {
                  branchRefs.current[branch.id] = el;
                }}
                className={`atlas-surface-alt rounded-2xl p-4 space-y-3 border transition-all ${
                  dimmed ? 'opacity-35' : 'opacity-100 shadow-sm'
                }`}
                style={{ borderColor: branch.color || subject?.accentLight }}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onFocusBranch(focusedBranchId === branch.id ? null : branch.id);
                      onInspectNode({
                        title: branch.title,
                        detail: branch.summary,
                        wikiQuery: branch.wikiQuery,
                      });
                    }}
                    className="text-left cursor-pointer space-y-1 w-full"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: branch.color || '#EC4899' }}
                      />
                      <span
                        className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: `${branch.color || '#EC4899'}18`,
                          color: branch.color || '#EC4899',
                        }}
                      >
                        Branch {bIdx + 1}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-sm leading-snug text-[var(--ink-primary)]">
                      {branch.title}
                    </h4>
                    <p className="font-hindi text-[11px] text-[var(--ink-muted)]">{branch.summary}</p>
                  </button>
                </div>

                {/* Leaf Nodes */}
                <div className="space-y-2 pt-1">
                  {branch.leaves.map((leaf: MindMapLeaf) => {
                    const hidden = mindQuizMode && !revealedLeafIds[leaf.id];
                    return (
                      <button
                        key={leaf.id}
                        type="button"
                        onClick={() => {
                          if (mindQuizMode) {
                            onRevealLeaf(leaf.id);
                          }
                          onInspectNode({
                            title: leaf.hook,
                            detail: leaf.detail,
                            wikiQuery: leaf.wikiQuery || branch.wikiQuery,
                            subBlockOrder: leaf.subBlockOrder,
                          });
                        }}
                        className="w-full text-left paper-flashcard rounded-xl p-2.5 text-xs space-y-1 hover:border-[var(--accent-primary)] cursor-pointer transition-colors"
                      >
                        <div className="font-hindi font-bold text-slate-950">
                          {leaf.hook}
                        </div>
                        <div className="font-hindi text-[11px] text-slate-700 leading-relaxed">
                          {hidden ? (
                            <span className="italic text-amber-700 font-semibold">
                              ? Recall first, click to reveal answer
                            </span>
                          ) : (
                            <RichFactText text={leaf.detail} />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
