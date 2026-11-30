import React from 'react';

interface RichFactTextProps {
  text: string;
  className?: string;
}

/**
 * Renders hard-copy style textbook typography:
 * - **bold highlight** -> crisp weighted emphasis
 * - [[num/den]] -> stacked printed fraction (no raw LaTeX delimiters)
 * - [Ans: X] or **Ans:** -> subtle emerald highlight badge
 */
export const RichFactText: React.FC<RichFactTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  // Strip stray LaTeX delimiters if ever passed by an external response
  const cleaned = text
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '[[$1/$2]]')
    .replace(/\$([^$]+)\$/g, '$1');

  const lines = cleaned.split('\n');

  const renderInline = (line: string, lineIdx: number) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\[\[[^\]/]+\/[^\]]+\]\]|\[Ans:[^\]]+\])/g);
    return tokens.map((tok, i) => {
      if (!tok) return null;
      if (tok.startsWith('**') && tok.endsWith('**')) {
        const inner = tok.slice(2, -2);
        return (
          <strong key={`${lineIdx}-${i}`} className="font-semibold text-inherit underline decoration-amber-500/40 decoration-2 underline-offset-2">
            {inner}
          </strong>
        );
      }
      if (tok.startsWith('[[') && tok.endsWith(']]') && tok.includes('/')) {
        const [num, den] = tok.slice(2, -2).split('/');
        return (
          <span
            key={`${lineIdx}-${i}`}
            className="inline-flex flex-col items-center justify-center align-middle mx-1 px-1 py-0.5 leading-none font-mono-num text-[0.82em]"
          >
            <span className="border-b border-current px-0.5 pb-0.5">{num}</span>
            <span className="pt-0.5">{den}</span>
          </span>
        );
      }
      if (tok.startsWith('[Ans:') && tok.endsWith(']')) {
        return (
          <span
            key={`${lineIdx}-${i}`}
            className="inline-block mx-1 px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 font-semibold text-[0.9em]"
          >
            {tok.slice(1, -1)}
          </span>
        );
      }
      return <React.Fragment key={`${lineIdx}-${i}`}>{tok}</React.Fragment>;
    });
  };

  return (
    <span className={`font-hindi ${className}`}>
      {lines.map((line, idx) => (
        <React.Fragment key={idx}>
          {renderInline(line, idx)}
          {idx < lines.length - 1 && <br />}
        </React.Fragment>
      ))}
    </span>
  );
};
