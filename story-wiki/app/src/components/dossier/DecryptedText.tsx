import { useEffect, useRef, useState } from 'react';

interface DecryptedTextProps {
  text: string;
  speed?: number;
  maxIterations?: number;
  sequential?: boolean;
  revealDirection?: 'start' | 'end' | 'center';
  useOriginalCharsOnly?: boolean;
  characters?: string;
  className?: string;
  encryptedClassName?: string;
  parentClassName?: string;
  animateOn?: 'hover' | 'view' | 'both';
}

const DEFAULT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*[]';

export function DecryptedText({
  text,
  speed = 40,
  maxIterations = 10,
  sequential = true,
  revealDirection = 'start',
  useOriginalCharsOnly = false,
  characters = DEFAULT_CHARS,
  className = '',
  encryptedClassName = 'text-primary/60',
  parentClassName = '',
  animateOn = 'both',
}: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState<string>(text);
  const [isHovering, setIsHovering] = useState<boolean>(false);
  const [isScrambling, setIsScrambling] = useState<boolean>(false);
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(() => new Set());
  const [hasAnimated, setHasAnimated] = useState<boolean>(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);

  // Reset cleanly when `text` prop changes (e.g. route param navigation between cases)
  useEffect(() => {
    setDisplayText(text);
    setRevealedIndices(new Set());
    setIsScrambling(false);
    setHasAnimated(false);
  }, [text]);

  useEffect(() => {
    let intervalId: number | undefined;
    let iteration = 0;

    const getNextIndex = (revealedSet: Set<number>): number => {
      const len = text.length;
      if (revealDirection === 'end') {
        return len - 1 - revealedSet.size;
      }
      if (revealDirection === 'center') {
        const middle = Math.floor(len / 2);
        const offset = Math.floor(revealedSet.size / 2);
        const nextIndex = revealedSet.size % 2 === 0 ? middle + offset : middle - offset - 1;
        if (nextIndex >= 0 && nextIndex < len && !revealedSet.has(nextIndex)) {
          return nextIndex;
        }
        for (let i = 0; i < len; i++) {
          if (!revealedSet.has(i)) return i;
        }
        return 0;
      }
      return revealedSet.size;
    };

    const availableChars = useOriginalCharsOnly
      ? Array.from(new Set(text.split(''))).filter(c => c !== ' ')
      : characters.split('');

    const shuffleText = (original: string, revealedSet: Set<number>): string => {
      if (useOriginalCharsOnly) {
        const nonSpaceUnrevealed = original
          .split('')
          .map((char, idx) => ({ char, idx, locked: char === ' ' || revealedSet.has(idx) }))
          .filter(item => !item.locked)
          .map(item => item.char);

        let poolIdx = 0;
        for (let i = nonSpaceUnrevealed.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [nonSpaceUnrevealed[i], nonSpaceUnrevealed[j]] = [
            nonSpaceUnrevealed[j],
            nonSpaceUnrevealed[i],
          ];
        }

        return original
          .split('')
          .map((char, idx) => {
            if (char === ' ' || revealedSet.has(idx)) return char;
            const next = nonSpaceUnrevealed[poolIdx++];
            return next ?? char;
          })
          .join('');
      }

      return original
        .split('')
        .map((char, idx) => {
          if (char === ' ' || revealedSet.has(idx)) return char;
          return availableChars[Math.floor(Math.random() * availableChars.length)] ?? char;
        })
        .join('');
    };

    if (isHovering) {
      setIsScrambling(true);
      intervalId = window.setInterval(() => {
        setRevealedIndices(prev => {
          if (sequential) {
            if (prev.size < text.length) {
              const nextIdx = getNextIndex(prev);
              const nextSet = new Set(prev);
              nextSet.add(nextIdx);
              setDisplayText(shuffleText(text, nextSet));
              return nextSet;
            }
            if (intervalId !== undefined) window.clearInterval(intervalId);
            setIsScrambling(false);
            setDisplayText(text);
            return prev;
          }

          setDisplayText(shuffleText(text, prev));
          iteration += 1;
          if (iteration >= maxIterations) {
            if (intervalId !== undefined) window.clearInterval(intervalId);
            setIsScrambling(false);
            setDisplayText(text);
          }
          return prev;
        });
      }, speed);
    } else {
      setDisplayText(text);
      setRevealedIndices(new Set());
      setIsScrambling(false);
    }

    return () => {
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [
    isHovering,
    text,
    speed,
    maxIterations,
    sequential,
    revealDirection,
    characters,
    useOriginalCharsOnly,
  ]);

  useEffect(() => {
    if (animateOn !== 'view' && animateOn !== 'both') return;
    if (hasAnimated) return;

    // Trigger cleanly on mount or when entering viewport
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsHovering(true);
      setHasAnimated(true);
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimated) {
            setIsHovering(true);
            setHasAnimated(true);
          }
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [animateOn, hasAnimated]);

  const hoverProps =
    animateOn === 'hover' || animateOn === 'both'
      ? {
          onMouseEnter: () => setIsHovering(true),
          onMouseLeave: () => setIsHovering(false),
        }
      : {};

  return (
    <span
      ref={containerRef}
      className={`inline-block whitespace-pre-wrap ${parentClassName}`}
      {...hoverProps}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {displayText.split('').map((char, index) => {
          const isRevealedOrDone =
            revealedIndices.has(index) || !isScrambling || !isHovering;
          return (
            <span
              key={index}
              className={isRevealedOrDone ? className : encryptedClassName}
            >
              {char}
            </span>
          );
        })}
      </span>
    </span>
  );
}
