import { useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Check, Copy } from 'lucide-react';
import type { Script } from '@/data/scripts';

interface Props {
  script: Script;
}

function extractText(children: ReactNode): string {
  if (typeof children === 'string') return children;
  if (Array.isArray(children)) return children.map(extractText).join('');
  if (children && typeof children === 'object' && 'props' in children) {
    return extractText((children as { props: { children?: ReactNode } }).props.children);
  }
  return '';
}

function PromptPreBlock({ children }: { children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleCopy = () => {
    const text = extractText(children).replace(/\n$/, '');
    if (!navigator.clipboard?.writeText) return;
    void navigator.clipboard.writeText(text).then(() => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setCopied(true);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1800);
    }).catch(() => {});
  };

  return (
    <div className="relative my-4 w-full max-w-full min-w-0">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Prompt copied' : 'Copy prompt'}
        title={copied ? 'Copied' : 'Copy prompt'}
        className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded border border-border/70 bg-background/85 px-2 py-1 text-[11px] font-mono text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
      >
        {copied ? (
          <>
            <Check className="w-3 h-3 text-primary" />
            <span className="text-primary">Copied</span>
          </>
        ) : (
          <>
            <Copy className="w-3 h-3" />
            <span>Copy</span>
          </>
        )}
      </button>
      <pre className="w-full max-w-full rounded-lg border border-primary/25 bg-card/90 p-4 pr-20 font-mono text-sm sm:text-[15px] leading-relaxed text-foreground/95 whitespace-pre-wrap break-words overflow-x-auto">
        {children}
      </pre>
    </div>
  );
}

// Parse script content into styled blocks
function parseScriptLine(line: string): { type: string; text: string } {
  const trimmed = line.trim();

  // Scene headings (INT./EXT.)
  if (/^(INT\.|EXT\.|INT\/EXT\.)/.test(trimmed)) {
    return { type: 'scene-heading', text: trimmed };
  }
  // Act/title cards
  if (/^(ACT |TITLE CARD:|COLD OPEN|FADE IN:|FADE OUT|FADE TO|SMASH TO|SMASH CUT|CUT TO)/.test(trimmed)) {
    return { type: 'direction-major', text: trimmed };
  }
  // Transitions
  if (/^(SUPER:|ON SCREEN:|ON PHONE:|ON CARD:)/.test(trimmed)) {
    return { type: 'on-screen', text: trimmed };
  }
  // Character names (ALL CAPS line that's a name, possibly with (V.O.) etc.)
  if (/^[A-Z][A-Z\s.'()-]+$/.test(trimmed) && trimmed.length < 60 && !trimmed.startsWith('A ') && !trimmed.startsWith('THE ')) {
    return { type: 'character', text: trimmed };
  }
  // Parentheticals
  if (/^\(.*\)$/.test(trimmed)) {
    return { type: 'parenthetical', text: trimmed };
  }
  // Scene separator
  if (trimmed === '---') {
    return { type: 'separator', text: '' };
  }
  // Writer's notes
  if (/^\[.*\]$/.test(trimmed)) {
    return { type: 'note', text: trimmed };
  }
  // Montage
  if (/^MONTAGE/.test(trimmed)) {
    return { type: 'direction-major', text: trimmed };
  }
  // Stage direction in lines starting with —
  if (trimmed.startsWith('—')) {
    return { type: 'action-beat', text: trimmed };
  }
  // Empty line
  if (!trimmed) {
    return { type: 'blank', text: '' };
  }

  return { type: 'action', text: trimmed };
}

export function ScriptReader({ script }: Props) {
  const isMarkdown = useMemo(() => {
    return script.content.includes('# ') || /^\s*#/m.test(script.content);
  }, [script.content]);

  const lines = useMemo(() => {
    if (isMarkdown) return [];
    return script.content.split('\n').map(parseScriptLine);
  }, [script.content, isMarkdown]);

  if (isMarkdown) {
    return (
      <div className="script-reader w-full min-w-0 max-w-4xl mx-auto font-mono leading-relaxed space-y-4 overflow-x-hidden">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkBreaks]}
          components={{
            h1: ({ children }) => (
              <h1 className="text-center font-bold text-foreground uppercase tracking-widest pt-8 pb-4 text-base sm:text-lg border-b border-border/30 mb-6">
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2 className="text-primary font-bold uppercase tracking-wide pt-6 pb-2 text-sm sm:text-base border-b border-primary/20 mb-2 mt-6">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-primary/90 font-semibold uppercase tracking-wider pt-4 pb-1 text-sm border-b border-primary/10 mb-2 mt-4">
                {children}
              </h3>
            ),
            h4: ({ children }) => (
              <h4 className="text-foreground font-semibold pt-3 pb-1 text-sm uppercase tracking-wide">
                {children}
              </h4>
            ),
            p: ({ children }) => {
              const text = extractText(children);
              const isChar = /^[A-Z][A-Z\s.'()-]+$/.test(text.trim()) && text.trim().length < 60 && !text.trim().startsWith('A ') && !text.trim().startsWith('THE ');
              if (isChar) {
                return (
                  <p className="text-center text-primary/90 font-semibold uppercase tracking-wider pt-4 pb-0.5 text-sm">
                    {children}
                  </p>
                );
              }
              if (/^\(.*\)$/.test(text.trim())) {
                return (
                  <p className="text-center text-muted-foreground italic text-sm pb-0.5">
                    {children}
                  </p>
                );
              }
              return <p className="text-foreground/90 py-0.5 break-words">{children}</p>;
            },
            ul: ({ children }) => (
              <ul className="list-disc list-inside pl-4 space-y-1 my-2">
                {children}
              </ul>
            ),
            li: ({ children }) => (
              <li className="text-foreground/80 py-0.5 break-words">
                {children}
              </li>
            ),
            pre: ({ children }) => <PromptPreBlock>{children}</PromptPreBlock>,
            code: ({ className, children }) => {
              const isFenced = Boolean(className?.includes('language-')) || String(children).includes('\n');
              if (isFenced) {
                return (
                  <code className="block font-mono text-inherit bg-transparent p-0 whitespace-pre-wrap break-words">
                    {children}
                  </code>
                );
              }
              return (
                <code className="px-1.5 py-0.5 rounded bg-muted text-primary font-mono text-[0.88em] break-words">
                  {children}
                </code>
              );
            },
            strong: ({ children }) => (
              <strong className="text-primary font-semibold">{children}</strong>
            ),
            hr: () => (
              <div className="py-4">
                <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
              </div>
            ),
            img: ({ src, alt }) => {
              let resolvedSrc = src || '';
              if (resolvedSrc.includes('assets/')) {
                const parts = resolvedSrc.split('assets/');
                let filename = parts[parts.length - 1];
                filename = filename.replace(/\.(png|jpg|jpeg)$/i, '.webp');
                
                const base = import.meta.env.BASE_URL || '/';
                const cleanBase = base.startsWith('/') ? base : '/' + base;
                const finalBase = cleanBase.endsWith('/') ? cleanBase : cleanBase + '/';
                resolvedSrc = `${window.location.origin}${finalBase}assets/${filename}`;
              }

              let width = 'auto';
              let alignClass = '';
              let cleanAlt = alt || '';

              if (alt && alt.includes('|')) {
                const segments = alt.split('|').map(s => s.trim());
                cleanAlt = segments[0];

                segments.slice(1).forEach(seg => {
                  const lowerSeg = seg.toLowerCase();
                  if (lowerSeg === 'left') {
                    alignClass = 'float-left mr-6 mb-6';
                  } else if (lowerSeg === 'right') {
                    alignClass = 'float-right ml-6 mb-6';
                  } else if (lowerSeg === 'center') {
                    alignClass = 'mx-auto block my-6';
                  } else if (lowerSeg === 'w-full') {
                    width = '100%';
                  } else if (lowerSeg.endsWith('%') || lowerSeg.endsWith('px') || !isNaN(Number(lowerSeg))) {
                    width = lowerSeg.endsWith('%') || lowerSeg.endsWith('px') ? lowerSeg : `${lowerSeg}px`;
                  }
                });
              }

              return (
                <span className={`inline-block clear-both ${alignClass}`} style={{ width: alignClass === 'mx-auto block my-6' || width === '100%' ? '100%' : 'auto' }}>
                  <img
                    src={resolvedSrc}
                    alt={cleanAlt}
                    className="rounded-md border border-border bg-card shadow-md max-w-full"
                    style={{ width: width === '100%' ? '100%' : width, height: 'auto', display: alignClass === 'mx-auto block my-6' ? 'block' : 'inline-block', margin: alignClass === 'mx-auto block my-6' ? '0 auto' : undefined }}
                  />
                  {cleanAlt && (
                    <span className="block text-center text-xs text-muted-foreground mt-2 font-serif italic">
                      {cleanAlt}
                    </span>
                  )}
                  <span className="block text-center text-[10px] text-red-500 font-mono mt-1 select-all">
                    Debug Path: {resolvedSrc}
                  </span>
                </span>
              );
            },
          }}
        >
          {script.content}
        </ReactMarkdown>
      </div>
    );
  }

  return (
    <div className="script-reader w-full min-w-0 max-w-4xl mx-auto font-mono leading-relaxed space-y-0 overflow-x-hidden">
      {lines.map((line, i) => {
        switch (line.type) {
          case 'scene-heading':
            return (
              <p key={i} className="text-primary font-bold uppercase tracking-wide pt-6 pb-2 text-sm border-b border-primary/20 mb-2">
                {line.text}
              </p>
            );
          case 'direction-major':
            return (
              <p key={i} className="text-center font-bold text-foreground uppercase tracking-widest py-4 text-sm">
                {line.text}
              </p>
            );
          case 'on-screen':
            return (
              <p key={i} className="text-accent italic pl-8 pr-8 py-1.5 text-sm bg-accent/5 rounded my-2">
                {line.text}
              </p>
            );
          case 'character':
            return (
              <p key={i} className="text-center text-primary/90 font-semibold uppercase tracking-wider pt-4 pb-0.5 text-sm">
                {line.text}
              </p>
            );
          case 'parenthetical':
            return (
              <p key={i} className="text-center text-muted-foreground italic text-sm pb-0.5">
                {line.text}
              </p>
            );
          case 'separator':
            return (
              <div key={i} className="py-4">
                <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
              </div>
            );
          case 'note':
            return (
              <p key={i} className="text-muted-foreground italic text-sm bg-muted/30 rounded p-3.5 my-4 border border-border/50">
                {line.text}
              </p>
            );
          case 'action-beat':
            return (
              <p key={i} className="text-foreground/85 pl-4 py-0.5 text-sm">
                {line.text}
              </p>
            );
          case 'blank':
            return <div key={i} className="h-2" />;
          case 'action':
          default:
            return (
              <p key={i} className="text-foreground/90 py-0.5">
                {line.text}
              </p>
            );
        }
      })}
    </div>
  );
}