import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Users, ExternalLink, ArrowRight, Search } from 'lucide-react';
import { SPY_DOSSIER_CHARACTERS, type DossierCharacter } from '@/data/spy-dossier';
import { RedactedText } from '@/components/dossier/RedactedSpan';

interface CharacterDossierModalProps {
  open: boolean;
  onClose: () => void;
}

type RosterFilter = 'all' | 'core' | 'continue';

export function CharacterDossierModal({ open, onClose }: CharacterDossierModalProps) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredCharacters = useMemo(() => {
    return SPY_DOSSIER_CHARACTERS.filter(char => {
      if (filter !== 'all' && char.rosterGroup !== filter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        char.name.toLowerCase().includes(q) ||
        char.role.toLowerCase().includes(q) ||
        char.profile.classification.toLowerCase().includes(q) ||
        char.profile.countries.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  if (!open) return null;

  const handleOpenCharacter = (char: DossierCharacter) => {
    onClose();
    navigate(`/dossier/character/${char.id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="operative-roster-title"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-6xl max-h-[88vh] rounded-xl border border-primary/35 bg-card shadow-[0_0_50px_hsl(155,100%,50%,0.12)] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-border bg-muted/30">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-primary mb-1">
              <Users className="h-3.5 w-3.5" />
              <span>Operative Personnel Registry · 12 Files</span>
            </div>
            <h2
              id="operative-roster-title"
              className="font-mono text-xl sm:text-2xl font-bold text-wiki-heading"
            >
              007: Spy Continue — Character Dossiers
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close operative roster"
            className="p-2 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-b border-border/70 bg-background/40">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${SPY_DOSSIER_CHARACTERS.length})` },
                {
                  id: 'core',
                  label: `Shadow Protocol (${SPY_DOSSIER_CHARACTERS.filter(c => c.rosterGroup === 'core').length})`,
                },
                {
                  id: 'continue',
                  label: `Spy Continue (${SPY_DOSSIER_CHARACTERS.filter(c => c.rosterGroup === 'continue').length})`,
                },
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 rounded text-xs font-mono border transition-colors ${
                  filter === tab.id
                    ? 'bg-primary text-primary-foreground border-primary font-semibold'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Filter operatives..."
              className="w-full pl-8 pr-3 py-1.5 rounded bg-background border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
            />
          </div>
        </div>

        {/* Character Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCharacters.map(char => (
            <div
              key={char.id}
              className="group flex flex-col justify-between rounded-lg border border-border bg-background/70 p-4 transition-all hover:border-primary/45 hover:shadow-[0_0_24px_hsl(155,100%,50%,0.07)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/25 truncate">
                    {char.profile.classification}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">
                    {char.rosterGroup === 'core' ? 'CORE-6' : 'EXT-007'}
                  </span>
                </div>

                {/* ASCII Art Face Block */}
                <button
                  type="button"
                  onClick={() => handleOpenCharacter(char)}
                  className="w-full text-left rounded-md border border-border/80 bg-card px-3 py-2.5 mb-3 group-hover:border-primary/40 transition-colors"
                >
                  <pre className="font-mono text-xs leading-tight text-primary text-center select-none overflow-x-auto">
                    {char.face.join('\n')}
                  </pre>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenCharacter(char)}
                  className="text-left w-full"
                >
                  <h3 className="font-mono text-sm font-bold text-wiki-heading group-hover:text-primary transition-colors">
                    {char.name}
                  </h3>
                  <p className="font-mono text-[11px] text-accent/85 mb-2">{char.role}</p>
                </button>

                <p className="font-serif text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                  <RedactedText text={char.profile.bio} />
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenCharacter(char)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-primary hover:underline"
                >
                  <span>Full Dossier</span>
                  <ArrowRight className="h-3 w-3" />
                </button>

                <Link
                  to={`/wiki/${char.wikiSlug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span>Wiki</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
