import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Flame,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react';
import type {
  GkQuestion,
  GkSolution,
  QuestionAttempt,
  ConfidenceEntry,
} from '../types/gk';
import { SolutionInlinePanel } from './SolutionInlinePanel';

interface Props {
  question: GkQuestion;
  displayIndex?: number;
  topicTitle: string;
  attempt?: QuestionAttempt;
  solution?: GkSolution;
  isBookmarked: boolean;
  confidence?: ConfidenceEntry;
  showAnswerImmediately?: boolean;
  onAttempt: (q: GkQuestion, selectedIndex: number) => void;
  onClearAttempt: (qId: string) => void;
  onToggleBookmark: (qId: string) => void;
  onRateConfidence: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution: (qId: string, sol: GkSolution) => void;
  onLogGeminiDoubt: (topicId: string, label: string) => void;
}

export const QuestionCard: React.FC<Props> = ({
  question,
  displayIndex,
  topicTitle,
  attempt,
  solution,
  isBookmarked,
  confidence,
  showAnswerImmediately = false,
  onAttempt,
  onClearAttempt,
  onToggleBookmark,
  onRateConfidence,
  onSaveCustomSolution,
  onLogGeminiDoubt,
}) => {
  const [expanded, setExpanded] = useState(showAnswerImmediately || Boolean(attempt));
  const letters = ['A', 'B', 'C', 'D'] as const;

  const isAnswered = Boolean(attempt) || showAnswerImmediately;
  const selected = attempt?.selectedIndex;

  return (
    <article
      id={`q-${question.id}`}
      className="paper-flashcard rounded-2xl p-4 sm:p-5 space-y-3 transition-shadow"
    >
      {/* Inline Metadata Header (No static pill badges) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-600">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-mono-num font-bold text-slate-900">
            {displayIndex ? `Q${displayIndex}` : `Q${question.qNum}`}
          </span>
          <span>·</span>
          <span>{question.setLabel}</span>
          {question.isExpected2026 && (
            <>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-bold text-rose-700 bg-rose-100/80 border border-rose-300 px-1.5 py-0.5 rounded">
                <Sparkles className="w-3 h-3 text-rose-600" />
                {question.weightageBadge || 'Expected 2026 · Weightage Match'}
              </span>
            </>
          )}
          {question.repeatCount >= 2 && (
            <>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                <Flame className="w-3.5 h-3.5 text-amber-600" />
                Repeated {question.repeatCount}&times;
              </span>
            </>
          )}
          {question.isMarathiSource && (
            <>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                <AlertCircle className="w-3 h-3" /> Marathi Shift Source
              </span>
            </>
          )}
        </div>

        <span className="font-mono-num text-[11px] text-slate-500">
          Block {question.subBlockOrder}
        </span>
      </div>

      {/* Question Stem */}
      <h4 className="font-hindi-scaled font-bold text-slate-950">
        {question.question}
      </h4>

      {question.questionImages && question.questionImages.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {question.questionImages.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Question figure ${i + 1}`}
              className="max-h-44 rounded-lg border border-slate-300 object-contain bg-slate-100"
            />
          ))}
        </div>
      )}

      {/* 4 Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {question.options.map((opt, idx) => {
          const isCorrectOption = idx === question.answerIndex;
          const isSelected = selected === idx;

          let btnStyle =
            'bg-slate-200/55 border-slate-300/90 text-slate-900 hover:bg-rose-100/70 hover:border-rose-400';

          if (isAnswered) {
            if (isCorrectOption) {
              btnStyle =
                'bg-emerald-100 border-emerald-500 text-emerald-950 font-semibold';
            } else if (isSelected && !isCorrectOption) {
              btnStyle =
                'bg-rose-100 border-rose-500 text-rose-950 font-semibold';
            } else {
              btnStyle = 'bg-slate-200/35 border-slate-300/60 text-slate-600';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                onAttempt(question, idx);
                setExpanded(true);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl border font-hindi-scaled-sm flex items-start justify-between gap-2 transition-colors cursor-pointer ${btnStyle}`}
            >
              <div className="flex items-start gap-2">
                <span className="font-mono-num font-bold shrink-0 mt-0.5">
                  {letters[idx]}.
                </span>
                <div className="space-y-1.5">
                  <span>{opt.text}</span>
                  {opt.images && opt.images.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {opt.images.map((src, imgIdx) => (
                        <img
                          key={imgIdx}
                          src={src}
                          alt={`Option ${letters[idx]} figure`}
                          className="max-h-20 rounded border border-slate-300 object-contain"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {isAnswered && isCorrectOption && (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              )}
              {isAnswered && isSelected && !isCorrectOption && (
                <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Solution Toggle Bar */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-900 cursor-pointer"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-4 h-4" /> Hide Solution
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" /> View Answer &amp; 4-Fact Solution
            </>
          )}
        </button>

        {isAnswered && (
          <span className="font-mono-num text-xs font-bold text-emerald-800">
            Correct Answer: {question.answerLetter}
          </span>
        )}
      </div>

      {expanded && (
        <SolutionInlinePanel
          question={question}
          solution={solution}
          topicTitle={topicTitle}
          isBookmarked={isBookmarked}
          confidence={confidence}
          hasAttempt={Boolean(attempt)}
          onToggleBookmark={onToggleBookmark}
          onClearAttempt={onClearAttempt}
          onRateConfidence={onRateConfidence}
          onSaveCustomSolution={onSaveCustomSolution}
          onLogGeminiDoubt={onLogGeminiDoubt}
        />
      )}
    </article>
  );
};
