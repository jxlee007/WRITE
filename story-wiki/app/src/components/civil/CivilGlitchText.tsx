interface CivilGlitchTextProps {
  text: string;
  className?: string;
}

/**
 * Chromatic-aberration glitch span ported cleanly from CIVIL-main without framer-motion.
 */
export function CivilGlitchText({ text, className = '' }: CivilGlitchTextProps) {
  return (
    <span className={`relative inline-block group cursor-default ${className}`}>
      <span className="relative z-10">{text}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 -translate-x-[2px] -translate-y-[1px] text-destructive opacity-0 group-hover:opacity-75 transition-opacity duration-150 select-none"
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 45%)' }}
      >
        {text}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 translate-x-[2px] translate-y-[1px] text-accent opacity-0 group-hover:opacity-75 transition-opacity duration-150 delay-75 select-none"
        style={{ clipPath: 'polygon(0 55%, 100% 45%, 100% 100%, 0 100%)' }}
      >
        {text}
      </span>
    </span>
  );
}
