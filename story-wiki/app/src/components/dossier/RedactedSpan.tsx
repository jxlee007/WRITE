import { useState, Fragment } from 'react';

interface RedactedTokenProps {
  text: string;
  forceReveal?: boolean;
}

/**
 * Interactive black-bar redaction span ported from SPY-main.
 * Reveals on hover, keyboard focus, or click/tap (sticky toggle on click).
 */
export function RedactedToken({ text, forceReveal = false }: RedactedTokenProps) {
  const [lockedOpen, setLockedOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  const isRevealed = forceReveal || lockedOpen || hovered;

  return (
    <button
      type="button"
      onClick={() => setLockedOpen(prev => !prev)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      title={isRevealed ? 'Click to re-redact' : 'Classified: hover, focus, or click to unredact'}
      aria-label={isRevealed ? `Declassified: ${text}` : 'Classified text — click or hover to unredact'}
      className={[
        'inline font-mono text-[0.9em] px-1.5 py-0.5 mx-0.5 rounded-sm border transition-all duration-200 align-baseline text-left',
        isRevealed
          ? 'bg-primary/10 text-primary border-primary/40 shadow-[0_0_8px_hsl(155,100%,50%,0.15)]'
          : 'bg-foreground/90 text-transparent border-foreground/70 select-none hover:bg-primary/10 hover:text-primary',
      ].join(' ')}
    >
      {text}
    </button>
  );
}

interface RedactedTextProps {
  text: string;
  forceReveal?: boolean;
  className?: string;
}

const TOKEN_PATTERN = /(\[\[[^\]]+\]\])/g;

/**
 * Parses `[[secret]]` spans inside dossier copy and renders interactive RedactedToken pills.
 */
export function RedactedText({ text, forceReveal = false, className = '' }: RedactedTextProps) {
  const parts = text.split(TOKEN_PATTERN);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('[[') && part.endsWith(']]') && part.length > 4) {
          const inner = part.slice(2, -2);
          return <RedactedToken key={idx} text={inner} forceReveal={forceReveal} />;
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </span>
  );
}
