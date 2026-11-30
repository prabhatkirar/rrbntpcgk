import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Send,
  Bookmark,
  RotateCcw,
  Loader2,
  Brain,
  CheckCircle2,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Zap,
} from 'lucide-react';
import type { GkQuestion, GkSolution, ConfidenceEntry } from '../types/gk';
import { RichFactText } from './RichFactText';

export type SolutionVariantKey =
  | 'memory_hook'
  | 'step_by_step'
  | 'why_not_others'
  | 'connected_rule';

export interface SessionChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: string;
  ts: number;
}

const LS_SOLUTIONS_KEY = 'gk_ai_solutions_v1';
const LS_VARIANTS_KEY = 'gk_ai_variants_v1';

const sessionChatMap = new Map<string, SessionChatMessage[]>();
const prewarmInFlight = new Set<string>();

function readJsonStore<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStore(key: string, val: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

export function hasVerifiedSolution(sol?: GkSolution): sol is GkSolution {
  return Boolean(
    sol &&
      sol.verifiedFact &&
      (sol.memoryHook?.trim() || sol.storyBreakdown?.trim())
  );
}

export function getSavedLocalSolution(questionId: string): GkSolution | undefined {
  const store = readJsonStore<Record<string, GkSolution>>(LS_SOLUTIONS_KEY, {});
  const hit = store[questionId];
  if (hit && (hit.memoryHook?.trim() || hit.storyBreakdown?.trim())) return hit;
  return undefined;
}

export function saveLocalSolution(questionId: string, sol: GkSolution): void {
  const store = readJsonStore<Record<string, GkSolution>>(LS_SOLUTIONS_KEY, {});
  const keys = Object.keys(store);
  if (keys.length >= 250 && !store[questionId]) {
    delete store[keys[0]];
  }
  store[questionId] = sol;
  writeJsonStore(LS_SOLUTIONS_KEY, store);
}

export function getSavedVariantReply(
  questionId: string,
  variantKey: SolutionVariantKey,
  staticSol?: GkSolution,
  customSol?: GkSolution
): string | null {
  const variantStore = readJsonStore<
    Record<string, Partial<Record<SolutionVariantKey, string>>>
  >(LS_VARIANTS_KEY, {});
  const directVariant = variantStore[questionId]?.[variantKey];
  if (directVariant && directVariant.trim()) {
    return directVariant.trim();
  }

  const sol = customSol || getSavedLocalSolution(questionId) || staticSol;
  if (!sol) return null;

  if (variantKey === 'memory_hook' && sol.memoryHook?.trim()) {
    return sol.memoryHook.trim();
  }
  if (variantKey === 'step_by_step' && sol.storyBreakdown?.trim()) {
    return sol.storyBreakdown.trim();
  }
  if (
    variantKey === 'why_not_others' &&
    Array.isArray(sol.whyNotOthers) &&
    sol.whyNotOthers.some((l) => Boolean(l?.trim()))
  ) {
    return sol.whyNotOthers
      .filter((l) => Boolean(l?.trim()))
      .map((l) => `🔹 ${l.trim()}`)
      .join('\n');
  }
  if (variantKey === 'connected_rule' && sol.connectedRule?.trim()) {
    return sol.connectedRule.trim();
  }
  return null;
}

export function saveVariantReply(
  questionId: string,
  variantKey: SolutionVariantKey,
  reply: string
): void {
  if (!reply.trim()) return;
  const store = readJsonStore<
    Record<string, Partial<Record<SolutionVariantKey, string>>>
  >(LS_VARIANTS_KEY, {});
  const keys = Object.keys(store);
  if (keys.length >= 300 && !store[questionId]) {
    delete store[keys[0]];
  }
  store[questionId] = {
    ...(store[questionId] || {}),
    [variantKey]: reply.trim(),
  };
  writeJsonStore(LS_VARIANTS_KEY, store);
}

export function getSessionQuestionChat(questionId: string): SessionChatMessage[] {
  return sessionChatMap.get(questionId) || [];
}

export function setSessionQuestionChat(
  questionId: string,
  messages: SessionChatMessage[]
): void {
  sessionChatMap.set(questionId, messages.slice(-24));
}

export function collectQuestionImages(question: GkQuestion): string[] {
  const out: string[] = [...(question.questionImages || [])];
  for (const opt of question.options || []) {
    if (Array.isArray(opt.images)) {
      for (const img of opt.images) {
        if (img && !out.includes(img)) out.push(img);
      }
    }
  }
  return out;
}

function emitGeminiAsked(topicId: string, questionId: string, label: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('gk-gemini-asked', {
      detail: { topicId, questionId, label },
    })
  );
}

export function prewarmQuestionSolution(
  question: GkQuestion,
  staticSol?: GkSolution,
  topicTitle?: string,
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void
): void {
  if (typeof window === 'undefined' || !navigator.onLine) return;
  if (hasVerifiedSolution(staticSol) || getSavedLocalSolution(question.id)) return;
  if (prewarmInFlight.has(question.id)) return;

  const run = async () => {
    if (prewarmInFlight.has(question.id)) return;
    prewarmInFlight.add(question.id);
    try {
      const res = await fetch('/api/gemini/solve-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.question,
          options: question.options.map((o) => o.text),
          answerLetter: question.answerLetter,
          answerText: question.options[question.answerIndex]?.text || '',
          topicTitle: topicTitle || '',
          questionImages: collectQuestionImages(question),
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      const nextSol: GkSolution = {
        id: question.id,
        verifiedFact: true,
        memoryHook: data.memoryHook || '',
        storyBreakdown: data.storyBreakdown || '',
        whyNotOthers: data.whyNotOthers || ['', '', '', ''],
        connectedRule: data.connectedRule || '',
      };
      saveLocalSolution(question.id, nextSol);
      onSaveCustomSolution?.(question.id, nextSol);
    } catch {
      // Silent idle prewarm failure
    } finally {
      prewarmInFlight.delete(question.id);
    }
  };

  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(() => void run(), { timeout: 2500 });
  } else {
    globalThis.setTimeout(() => void run(), 450);
  }
}

const VARIANT_TABS: { key: SolutionVariantKey; label: string; apiMode: string }[] = [
  { key: 'memory_hook', label: 'Memory Trick', apiMode: 'memory_hook' },
  { key: 'step_by_step', label: 'Step-by-Step', apiMode: 'explain_from_zero' },
  { key: 'why_not_others', label: 'Why Not Options?', apiMode: 'why_others_wrong' },
  { key: 'connected_rule', label: 'Connected Rule', apiMode: 'connected_rule' },
];

export interface ShortSolutionBlockProps {
  question: GkQuestion;
  solution?: GkSolution;
  topicTitle?: string;
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void;
  defaultExpanded?: boolean;
  compact?: boolean;
}

export const ShortSolutionBlock: React.FC<ShortSolutionBlockProps> = ({
  question,
  solution,
  topicTitle = '',
  onSaveCustomSolution,
  defaultExpanded = true,
  compact = false,
}) => {
  const [open, setOpen] = useState(defaultExpanded);
  const [activeVariant, setActiveVariant] = useState<SolutionVariantKey | 'all_4'>('all_4');
  const [localSol, setLocalSol] = useState<GkSolution | undefined>(() =>
    (hasVerifiedSolution(solution) ? solution : undefined) || getSavedLocalSolution(question.id)
  );
  const [variantText, setVariantText] = useState<string | null>(null);
  const [loadingVariant, setLoadingVariant] = useState(false);
  const [solvingDeep, setSolvingDeep] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const effectiveSol = useMemo(
    () =>
      (hasVerifiedSolution(solution) ? solution : undefined) ||
      localSol ||
      getSavedLocalSolution(question.id),
    [solution, localSol, question.id]
  );

  useEffect(() => {
    setLocalSol(
      (hasVerifiedSolution(solution) ? solution : undefined) || getSavedLocalSolution(question.id)
    );
    setVariantText(null);
    setActiveVariant('all_4');
    setErrMsg('');
  }, [question.id, solution]);

  const handleSelectVariant = async (tab: (typeof VARIANT_TABS)[number]) => {
    setOpen(true);
    setActiveVariant(tab.key);
    setErrMsg('');

    const instant = getSavedVariantReply(
      question.id,
      tab.key,
      solution,
      effectiveSol
    );
    if (instant) {
      setVariantText(instant);
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setVariantText(null);
      setErrMsg('Offline mode: connect briefly to load this explanation.');
      return;
    }

    setLoadingVariant(true);
    setVariantText('');
    try {
      const res = await fetch('/api/gemini/question-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.question,
          options: question.options.map((o) => o.text),
          answerLetter: question.answerLetter,
          answerText: question.options[question.answerIndex]?.text || '',
          topicTitle,
          mode: tab.apiMode,
          questionImages: collectQuestionImages(question),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load AI explanation');
      const reply = String(data.reply || '').trim();
      if (reply) {
        saveVariantReply(question.id, tab.key, reply);
        setVariantText(reply);
        emitGeminiAsked(question.topicId, question.id, `AI Variant (${tab.label})`);
      }
    } catch (e) {
      setErrMsg(e instanceof Error ? e.message : 'AI request failed');
    } finally {
      setLoadingVariant(false);
    }
  };

  const handleDeepSolve = async () => {
    setOpen(true);
    setSolvingDeep(true);
    setErrMsg('');
    try {
      const res = await fetch('/api/gemini/solve-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.question,
          options: question.options.map((o) => o.text),
          answerLetter: question.answerLetter,
          answerText: question.options[question.answerIndex]?.text || '',
          topicTitle,
          questionImages: collectQuestionImages(question),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI Deep Solve failed');
      const nextSol: GkSolution = {
        id: question.id,
        verifiedFact: true,
        memoryHook: data.memoryHook,
        storyBreakdown: data.storyBreakdown,
        whyNotOthers: data.whyNotOthers,
        connectedRule: data.connectedRule,
      };
      saveLocalSolution(question.id, nextSol);
      setLocalSol(nextSol);
      setActiveVariant('all_4');
      onSaveCustomSolution?.(question.id, nextSol);
      emitGeminiAsked(question.topicId, question.id, `AI Deep Solve: ${question.id}`);
    } catch (e) {
      setErrMsg(e instanceof Error ? e.message : 'AI Deep Solve failed');
    } finally {
      setSolvingDeep(false);
    }
  };

  return (
    <div className="rounded-xl bg-slate-200/55 border border-slate-300/90 overflow-hidden text-slate-900">
      {/* Collapsible Summary Bar */}
      <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-slate-200/65 border-b border-slate-300/70">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 cursor-pointer"
        >
          <Brain className="w-4 h-4 text-rose-600 shrink-0" />
          <span>Memory Trick &amp; 4-Fact Breakdown</span>
          {effectiveSol && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-mono-num text-emerald-700">
              <Zap className="w-3 h-3" /> Instant
            </span>
          )}
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          disabled={solvingDeep}
          onClick={handleDeepSolve}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-rose-700 text-slate-50 hover:bg-rose-800 disabled:opacity-60 cursor-pointer"
        >
          {solvingDeep ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Sparkles className="w-3 h-3" />
          )}
          AI 4-Fact Deep Solve
        </button>
      </div>

      {open && (
        <div className={`${compact ? 'p-3' : 'p-3.5'} space-y-2.5 text-xs sm:text-[13px] leading-relaxed`}>
          {/* 4 Instant Mode Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveVariant('all_4')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                activeVariant === 'all_4'
                  ? 'bg-slate-900 text-slate-50 border-slate-900'
                  : 'bg-slate-100/80 border-slate-300 text-slate-700 hover:bg-slate-200'
              }`}
            >
              4-Fact Card
            </button>
            {VARIANT_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => void handleSelectVariant(tab)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  activeVariant === tab.key
                    ? 'bg-rose-700 text-slate-50 border-rose-800'
                    : 'bg-slate-100/80 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {errMsg && (
            <div className="rounded-lg bg-rose-100 border border-rose-300 px-3 py-2 text-xs text-rose-800">
              {errMsg}
            </div>
          )}

          {activeVariant !== 'all_4' ? (
            <div className="rounded-lg bg-slate-100/90 border border-slate-300 p-3 font-hindi text-slate-900">
              {loadingVariant ? (
                <span className="inline-flex items-center gap-1.5 text-rose-700 text-xs font-semibold">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating breakdown...
                </span>
              ) : variantText ? (
                <RichFactText text={variantText} />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>Verified breakdown is not cached yet for this view.</span>
                  <button
                    type="button"
                    onClick={handleDeepSolve}
                    className="px-2.5 py-1 rounded bg-rose-700 text-slate-50 font-bold cursor-pointer"
                  >
                    Generate Solution
                  </button>
                </div>
              )}
            </div>
          ) : effectiveSol ? (
            <div className="space-y-2.5">
              {effectiveSol.memoryHook && (
                <div className="rounded-lg bg-amber-100/75 border border-amber-300/80 p-2.5 font-hindi">
                  <RichFactText text={effectiveSol.memoryHook} />
                </div>
              )}

              {effectiveSol.storyBreakdown && (
                <div className="font-hindi space-y-1 text-slate-800">
                  <RichFactText text={effectiveSol.storyBreakdown} />
                </div>
              )}

              {Array.isArray(effectiveSol.whyNotOthers) && effectiveSol.whyNotOthers.length > 0 && (
                <div className="space-y-1 pt-0.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Option-by-Option Fact Verification:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-hindi">
                    {effectiveSol.whyNotOthers.map((line, i) => (
                      <div
                        key={i}
                        className={`rounded-lg px-2.5 py-1.5 border ${
                          i === question.answerIndex
                            ? 'bg-emerald-100/75 border-emerald-400/70'
                            : 'bg-slate-100/80 border-slate-300/70'
                        }`}
                      >
                        <RichFactText text={line} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {effectiveSol.connectedRule && (
                <div className="rounded-lg bg-slate-100 border border-slate-300 p-2.5 font-hindi text-slate-800">
                  <RichFactText text={effectiveSol.connectedRule} />
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg bg-slate-100/80 border border-slate-300 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
              <span>4-Fact solution is not cached for this item yet.</span>
              <button
                type="button"
                disabled={solvingDeep}
                onClick={handleDeepSolve}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-700 text-slate-50 font-bold cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" /> Generate 4-Fact Solution
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface QuestionGeminiChatProps {
  question: GkQuestion;
  topicTitle?: string;
  defaultOpen?: boolean;
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void;
}

export const QuestionGeminiChat: React.FC<QuestionGeminiChatProps> = ({
  question,
  topicTitle = '',
  defaultOpen = false,
  onSaveCustomSolution,
}) => {
  const [chatOpen, setChatOpen] = useState(defaultOpen);
  const [chatInput, setChatInput] = useState('');
  const [chatStreaming, setChatStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [messages, setMessages] = useState<SessionChatMessage[]>(() =>
    getSessionQuestionChat(question.id)
  );
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    setMessages(getSessionQuestionChat(question.id));
    setStreamingText('');
    setAiError('');
  }, [question.id]);

  // Idle prewarm if online & unsolved
  useEffect(() => {
    prewarmQuestionSolution(question, undefined, topicTitle, onSaveCustomSolution);
  }, [question.id, topicTitle]);

  const runChatPrompt = async (mode: string, customMessage?: string, chipLabel?: string) => {
    setChatOpen(true);
    setChatStreaming(true);
    setStreamingText('');
    setAiError('');

    const userDisplay = customMessage || chipLabel || mode;
    const userMsg: SessionChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: userDisplay,
      mode,
      ts: Date.now(),
    };
    const nextHistory = [...getSessionQuestionChat(question.id), userMsg];
    setSessionQuestionChat(question.id, nextHistory);
    setMessages(nextHistory);

    const imageRefs = collectQuestionImages(question);
    let finalAssistantText = '';

    try {
      const res = await fetch('/api/gemini/question-chat-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.question,
          options: question.options.map((o) => o.text),
          answerLetter: question.answerLetter,
          answerText: question.options[question.answerIndex]?.text || '',
          topicTitle,
          mode,
          userMessage: customMessage || '',
          questionImages: imageRefs,
        }),
      });

      if (!res.ok || !res.body) {
        const fb = await fetch('/api/gemini/question-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: question.question,
            options: question.options.map((o) => o.text),
            answerLetter: question.answerLetter,
            answerText: question.options[question.answerIndex]?.text || '',
            topicTitle,
            mode,
            userMessage: customMessage || '',
            questionImages: imageRefs,
          }),
        });
        const fbJson = await fb.json();
        if (!fb.ok) throw new Error(fbJson.error || 'AI chat failed');
        finalAssistantText = String(fbJson.reply || '');
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const rawJson = line.slice(5).trim();
            if (!rawJson) continue;
            const payload = JSON.parse(rawJson) as {
              chunk?: string;
              error?: string;
              done?: boolean;
            };
            if (payload.error) throw new Error(payload.error);
            if (payload.chunk) {
              finalAssistantText += payload.chunk;
              setStreamingText(finalAssistantText);
            }
          }
        }
      }

      if (finalAssistantText.trim()) {
        const assistantMsg: SessionChatMessage = {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: finalAssistantText.trim(),
          mode,
          ts: Date.now(),
        };
        const completed = [...nextHistory, assistantMsg];
        setSessionQuestionChat(question.id, completed);
        setMessages(completed);

        if (mode === 'memory_hook') saveVariantReply(question.id, 'memory_hook', finalAssistantText);
        if (mode === 'explain_from_zero') saveVariantReply(question.id, 'step_by_step', finalAssistantText);
        if (mode === 'why_others_wrong') saveVariantReply(question.id, 'why_not_others', finalAssistantText);

        emitGeminiAsked(question.topicId, question.id, `AI Doubt (${mode})`);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI streaming failed');
    } finally {
      setStreamingText('');
      setChatStreaming(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setChatOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-slate-50 hover:bg-slate-800 cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5 text-rose-400" />
          Ask Tutor {messages.length > 0 ? `(${messages.length})` : ''}
        </button>
      </div>

      {chatOpen && (
        <div className="rounded-xl bg-slate-900 text-slate-100 p-3.5 space-y-3 border border-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Instant Question Tutor (Hindi + English Anchors)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'memory_hook', label: 'Build Memory Hook' },
                { id: 'explain_from_zero', label: 'Explain from Zero' },
                { id: 'why_others_wrong', label: 'Why Others Wrong?' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  disabled={chatStreaming}
                  onClick={() => void runChatPrompt(btn.id, undefined, btn.label)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold border border-slate-700 cursor-pointer disabled:opacity-50"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatInput.trim() || chatStreaming) return;
              const q = chatInput.trim();
              setChatInput('');
              void runChatPrompt('custom', q);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask any doubt (e.g., how to distinguish Article 123 vs Article 213)..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-rose-400"
            />
            <button
              type="submit"
              disabled={chatStreaming || !chatInput.trim()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-slate-50 font-bold text-xs hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
            >
              {chatStreaming ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              Ask
            </button>
          </form>

          {aiError && (
            <div className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-lg px-3 py-2">
              {aiError}
            </div>
          )}

          {(messages.length > 0 || chatStreaming) && (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-lg p-2.5 text-xs sm:text-[13px] font-hindi leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-slate-800 border border-rose-500/35 text-rose-100'
                      : 'bg-slate-800/85 border border-slate-700 text-slate-100'
                  }`}
                >
                  {m.role === 'user' ? (
                    <div className="font-semibold">You: {m.text}</div>
                  ) : (
                    <>
                      <RichFactText text={m.text} />
                      <div className="mt-1.5 pt-1.5 border-t border-slate-700/80 flex items-center gap-1 text-[10px] text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Verified Tutor Explanation
                      </div>
                    </>
                  )}
                </div>
              ))}

              {chatStreaming && (
                <div className="rounded-lg bg-slate-800/85 border border-slate-700 p-2.5 text-xs sm:text-[13px] font-hindi leading-relaxed">
                  {streamingText ? (
                    <RichFactText text={streamingText} />
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-rose-300">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating explanation...
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface Props {
  question: GkQuestion;
  solution?: GkSolution;
  topicTitle: string;
  isBookmarked?: boolean;
  confidence?: ConfidenceEntry;
  hasAttempt?: boolean;
  onToggleBookmark?: (qId: string) => void;
  onClearAttempt?: (qId: string) => void;
  onRateConfidence?: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void;
  onLogGeminiDoubt?: (topicId: string, label: string) => void;
}

export const SolutionInlinePanel: React.FC<Props> = ({
  question,
  solution,
  topicTitle,
  isBookmarked = false,
  confidence,
  hasAttempt = false,
  onToggleBookmark,
  onClearAttempt,
  onRateConfidence,
  onSaveCustomSolution,
}) => {
  return (
    <div className="mt-3 pt-3 border-t border-slate-300/70 space-y-3 text-slate-900">
      {/* Action Toolbar */}
      {(onToggleBookmark || onClearAttempt || onRateConfidence) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={() => onToggleBookmark(question.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                  isBookmarked
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-900'
                    : 'bg-slate-200/70 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
            )}

            {hasAttempt && onClearAttempt && (
              <button
                type="button"
                onClick={() => onClearAttempt(question.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-200/70 border border-slate-300 text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}

            {onRateConfidence && (
              <div className="inline-flex items-center gap-1 pl-1">
                <span className="text-[11px] font-semibold text-slate-600">Review:</span>
                {(['1d', '3d', '7d'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onRateConfidence(question.id, question.topicId, r)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono-num font-bold border cursor-pointer ${
                      confidence?.rating === r
                        ? 'bg-rose-700 text-slate-50 border-rose-800'
                        : 'bg-slate-200/60 border-slate-300 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {r === '1d' ? '1d Hard' : r === '3d' ? '3d Medium' : '7d Mastered'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Unified Instant 0ms Short Solution Block */}
      <ShortSolutionBlock
        question={question}
        solution={solution}
        topicTitle={topicTitle}
        onSaveCustomSolution={onSaveCustomSolution}
        defaultExpanded={true}
      />

      {/* Unified Per-Question Session Gemini AI Chat */}
      <QuestionGeminiChat
        question={question}
        topicTitle={topicTitle}
        onSaveCustomSolution={onSaveCustomSolution}
      />
    </div>
  );
};
