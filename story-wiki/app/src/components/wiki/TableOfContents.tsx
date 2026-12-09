import { useEffect, useState } from 'react';
import { List } from 'lucide-react';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

function extractHeadings(content: string): TocItem[] {
  const headings: TocItem[] = [];
  const lines = content.split('\n');
  for (const line of lines) {
    const match = line.match(/^(#{2,3})\s+(.+)/);
    if (match) {
      const level = match[1].length;
      const text = match[2]
        .replace(/\*\*/g, '')
        .replace(/`/g, '')
        .replace(/\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]/g, (_, raw, label) => label || raw)
        .trim();
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      headings.push({ id, text, level });
    }
  }
  return headings;
}

export function MobileTableOfContents({ content }: { content: string }) {
  const headings = extractHeadings(content);
  if (headings.length === 0) return null;

  return (
    <details className="lg:hidden mb-6 rounded-lg border border-border bg-card/70 px-4 py-3">
      <summary className="cursor-pointer list-none flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary">
        <List className="h-3.5 w-3.5" />
        <span>On this page ({headings.length})</span>
      </summary>
      <nav className="mt-3 space-y-1.5 border-l border-border/60">
        {headings.map(h => (
          <a
            key={h.id}
            href={`#${h.id}`}
            className={`block text-sm text-muted-foreground hover:text-primary transition-colors py-0.5 ${
              h.level === 3 ? 'pl-6' : 'pl-3'
            }`}
          >
            {h.text}
          </a>
        ))}
      </nav>
    </details>
  );
}

export function TableOfContents({ content }: { content: string }) {
  const headings = extractHeadings(content);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0.1 },
    );

    const timer = setTimeout(() => {
      headings.forEach(h => {
        const el = document.getElementById(h.id);
        if (el) observer.observe(el);
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <aside className="hidden lg:block w-60 xl:w-72 shrink-0">
      <div className="sticky top-20 rounded-lg border border-border/60 bg-card/40 p-4 max-h-[calc(100vh-6rem)] overflow-y-auto">
        <h3 className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-3">
          Contents
        </h3>
        <nav className="space-y-1.5 border-l border-border/50">
          {headings.map(h => (
            <a
              key={h.id}
              href={`#${h.id}`}
              className={`block text-sm leading-snug transition-colors py-0.5 ${
                h.level === 3 ? 'pl-6' : 'pl-3'
              } ${
                activeId === h.id
                  ? 'text-primary border-l-2 border-primary -ml-px font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {h.text}
            </a>
          ))}
        </nav>
      </div>
    </aside>
  );
}
