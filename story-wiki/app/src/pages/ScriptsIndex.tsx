import { Link } from 'react-router-dom';
import { scripts, genreLabels, statusLabels, statusColors } from '@/data/scripts';
import { FileText, ArrowRight } from 'lucide-react';

export default function ScriptsIndex() {
  return (
    <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10">
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <FileText className="h-8 w-8 sm:h-9 sm:w-9 text-primary animate-glow-pulse" />
          <h1 className="font-mono text-3xl sm:text-4xl font-bold text-wiki-heading">Scripts & Proses</h1>
        </div>
        <p className="font-serif text-base sm:text-lg text-foreground/85 leading-relaxed max-w-2xl">
          My personal collection of scripts and screenplays — from early drafts to completed pieces.
        </p>
        <div className="mt-4 h-px bg-gradient-to-r from-primary/60 via-primary/20 to-transparent" />
      </div>

      <div className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {scripts.map(s => (
          <Link
            key={s.slug}
            to={`/scripts/${s.slug}`}
            className="group rounded-lg border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-[0_0_20px_hsl(155,100%,50%,0.05)]"
          >
            <div className="flex items-start justify-between mb-2">
              <h2 className="font-mono text-lg font-semibold text-wiki-heading group-hover:text-primary transition-colors">
                {s.title}
              </h2>
              <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
            </div>
            <p className="font-serif text-sm sm:text-[15px] text-muted-foreground line-clamp-3 mb-4 leading-relaxed">
              {s.synopsis}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded">
                {genreLabels[s.genre]}
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${statusColors[s.status]}`}>
                {statusLabels[s.status]}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground ml-auto">
                {s.project}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 pt-6 border-t border-border">
        <p className="font-mono text-xs text-muted-foreground">
          <span className="text-primary">{scripts.length}</span> scripts ·{' '}
          <span className="text-primary">{new Set(scripts.map(s => s.genre)).size}</span> genres ·{' '}
          <span className="text-primary">{scripts.filter(s => s.status === 'completed').length}</span> completed
        </p>
      </div>
    </div>
  );
}