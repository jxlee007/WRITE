import { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Shield,
  Users,
  Search,
  Clock,
  Layers,
  Film,
  Sparkles,
  FileText,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import {
  SPY_DOSSIER_CASES,
  SPY_DOSSIER_CHARACTERS,
  DOSSIER_ARCS,
  SPY_UX_GUIDELINES,
  resolveSpyImageUrl,
  type DossierArcKey,
  type DossierDecade,
} from '@/data/spy-dossier';
import { DecryptedText } from '@/components/dossier/DecryptedText';
import { RedactedText } from '@/components/dossier/RedactedSpan';
import { CharacterDossierModal } from '@/components/dossier/CharacterDossierModal';

type DecadeFilter = 'all' | DossierDecade;
type ArcFilter = 'all' | DossierArcKey;

export default function DossierPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [decade, setDecade] = useState<DecadeFilter>('all');
  const [arc, setArc] = useState<ArcFilter>('all');
  const [motifOnly, setMotifOnly] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [charactersOpen, setCharactersOpen] = useState<boolean>(
    () => searchParams.get('characters') === 'open',
  );
  const [showGuidelines, setShowGuidelines] = useState<boolean>(false);

  useEffect(() => {
    if (searchParams.get('characters') === 'open') {
      setCharactersOpen(true);
    }
  }, [searchParams]);

  const handleCloseCharacters = () => {
    setCharactersOpen(false);
    if (searchParams.has('characters')) {
      const next = new URLSearchParams(searchParams);
      next.delete('characters');
      setSearchParams(next, { replace: true });
    }
  };

  const decadeCounts = useMemo(
    () => ({
      all: SPY_DOSSIER_CASES.length,
      '2000s': SPY_DOSSIER_CASES.filter(c => c.year === '2000s').length,
      '2010s': SPY_DOSSIER_CASES.filter(c => c.year === '2010s').length,
      '2020s': SPY_DOSSIER_CASES.filter(c => c.year === '2020s').length,
    }),
    [],
  );

  const filteredCases = useMemo(() => {
    return SPY_DOSSIER_CASES.filter(c => {
      if (decade !== 'all' && c.year !== decade) return false;
      if (arc !== 'all' && c.arcKey !== arc) return false;
      if (motifOnly && !c.has80Motif) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q)) ||
        c.content.evidence.some(
          ev =>
            ev.title.toLowerCase().includes(q) || ev.description.toLowerCase().includes(q),
        )
      );
    });
  }, [decade, arc, motifOnly, query]);

  const heroImageUrl = resolveSpyImageUrl('c6138875-a9c0-4dab-a7f1-66a261c7671e.png');

  return (
    <div className="flex-1 min-w-0 flex justify-center">
      <div className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-10 min-w-0">
        {/* Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-xs font-mono text-muted-foreground">
          <div className="flex items-center gap-2">
            <Link to="/" className="hover:text-foreground transition-colors">
              Wiki
            </Link>
            <span>/</span>
            <Link to="/wiki/007-spy" className="hover:text-primary transition-colors">
              007: Spy Continue
            </Link>
            <span>/</span>
            <span className="text-primary">Classified Dossier</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/scripts/007-spy-treatment"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border bg-card hover:border-primary/40 hover:text-primary transition-colors"
            >
              <FileText className="h-3 w-3" />
              <span>Treatment (39 Scenes)</span>
            </Link>
            <Link
              to="/wiki/shadow-protocol-archive"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border bg-card hover:border-primary/40 hover:text-primary transition-colors"
            >
              <BookOpen className="h-3 w-3" />
              <span>Archive Notes</span>
            </Link>
          </div>
        </div>

        {/* Hero Panel */}
        <section className="relative overflow-hidden rounded-xl border border-primary/35 bg-card p-6 sm:p-8 mb-8 shadow-[0_0_32px_hsl(155,100%,50%,0.06)]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none"
            style={{ backgroundImage: `url("${heroImageUrl}")` }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/85 to-background/70 pointer-events-none"
          />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-primary bg-primary/10 border border-primary/30 px-2.5 py-1 rounded">
                <Shield className="h-3.5 w-3.5" />
                <span>Intelligence Archive // Clear-1985-007</span>
              </div>

              <button
                type="button"
                onClick={() => setCharactersOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-primary text-primary-foreground font-mono text-xs font-semibold hover:bg-primary/90 transition-colors"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Operative Roster ({SPY_DOSSIER_CHARACTERS.length})</span>
              </button>
            </div>

            <h1 className="font-mono text-2xl sm:text-4xl font-bold text-wiki-heading mb-3 leading-tight">
              <DecryptedText text="LIFE OF SHADE'S // SHADOW PROTOCOL" animateOn="view" />
            </h1>

            <p className="font-serif text-base text-foreground/85 leading-relaxed max-w-3xl mb-5">
              Non-linear field dossier mapping{' '}
              <RedactedText text="[[Subject Alpha / Agent 007]]" /> from rural India
              through RAW&apos;s <RedactedText text="[[Project Ghost erasure]]" />, Middle East
              anti-corruption sabotage, American custody, and the{' '}
              <RedactedText text="[[London Thames extraction]]" />. Click or hover redacted spans
              to reveal intel, or inspect individual case files and storyboard keyframes below.
            </p>

            {/* Quick Telemetry Strip */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <span className="px-2.5 py-1 rounded bg-muted/70 border border-border text-foreground/90">
                <span className="text-primary font-semibold">{SPY_DOSSIER_CASES.length}</span> Case
                Files (01a–06h)
              </span>
              <span className="px-2.5 py-1 rounded bg-muted/70 border border-border text-foreground/90">
                <span className="text-primary font-semibold">{SPY_DOSSIER_CHARACTERS.length}</span>{' '}
                Operatives
              </span>
              <button
                type="button"
                onClick={() => setShowGuidelines(prev => !prev)}
                className="px-2.5 py-1 rounded bg-muted/70 border border-border hover:border-primary/40 text-accent transition-colors"
              >
                {showGuidelines ? 'Hide UX Architecture ▲' : 'Interactive Systems & UX ▼'}
              </button>
            </div>

            {showGuidelines && (
              <div className="mt-4 pt-4 border-t border-border/70 grid gap-4 sm:grid-cols-2 text-xs">
                <div>
                  <h2 className="font-mono uppercase tracking-wider text-primary mb-2">
                    Global Components (`spy-story.json`)
                  </h2>
                  <ul className="space-y-1.5 text-muted-foreground font-serif">
                    {SPY_UX_GUIDELINES.global_components.map(comp => (
                      <li key={comp.name}>
                        <strong className="font-mono text-foreground">{comp.name}:</strong>{' '}
                        {comp.description}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="font-mono uppercase tracking-wider text-primary mb-2">
                    Declassification Rules
                  </h2>
                  <ul className="space-y-1.5 text-muted-foreground font-serif list-disc pl-4">
                    {SPY_UX_GUIDELINES.interaction_principles.map(rule => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Controls: Decades, Arcs, Motif Tracker & Search */}
        <section className="rounded-lg border border-border bg-card/80 p-4 mb-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Decade Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mr-1 inline-flex items-center gap-1">
                <Clock className="h-3 w-3 text-primary/70" /> Era:
              </span>
              {(
                [
                  { key: 'all', label: `All (${decadeCounts.all})` },
                  { key: '2000s', label: `2000s (${decadeCounts['2000s']})` },
                  { key: '2010s', label: `2010s (${decadeCounts['2010s']})` },
                  { key: '2020s', label: `2020s (${decadeCounts['2020s']})` },
                ] as const
              ).map(item => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setDecade(item.key)}
                  className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                    decade === item.key
                      ? 'bg-primary text-primary-foreground border-primary font-semibold'
                      : 'bg-background border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Motif 80 + Search */}
            <div className="flex flex-wrap items-center gap-2 flex-1 justify-end min-w-[240px]">
              <button
                type="button"
                onClick={() => setMotifOnly(prev => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
                  motifOnly
                    ? 'bg-amber-400/15 text-amber-300 border-amber-400/50'
                    : 'bg-background border-border text-muted-foreground hover:text-amber-300 hover:border-amber-400/40'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>₹80 Motif</span>
              </button>

              <div className="relative flex-1 max-w-xs min-w-[180px]">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search cases, evidence, tags..."
                  aria-label="Search dossier cases"
                  className="w-full pl-8 pr-3 py-1.5 rounded bg-background border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                />
              </div>
            </div>
          </div>

          {/* Arc Filter Row */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/60">
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mr-1 inline-flex items-center gap-1">
              <Layers className="h-3 w-3 text-accent/70" /> Arc:
            </span>
            <button
              type="button"
              onClick={() => setArc('all')}
              className={`px-2.5 py-0.5 rounded text-[11px] font-mono border transition-colors ${
                arc === 'all'
                  ? 'bg-accent/15 text-accent border-accent/50 font-semibold'
                  : 'bg-background border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              All Arcs
            </button>
            {DOSSIER_ARCS.map(a => (
              <button
                key={a.key}
                type="button"
                onClick={() => setArc(a.key)}
                className={`px-2.5 py-0.5 rounded text-[11px] font-mono border transition-colors ${
                  arc === a.key
                    ? 'bg-accent/15 text-accent border-accent/50 font-semibold'
                    : 'bg-background border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {a.key}
              </button>
            ))}

            {(decade !== 'all' || arc !== 'all' || motifOnly || query.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setDecade('all');
                  setArc('all');
                  setMotifOnly(false);
                  setQuery('');
                }}
                className="ml-auto text-[11px] font-mono text-primary hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        </section>

        {/* Motif Callout when toggled */}
        {motifOnly && (
          <div className="mb-6 rounded-lg border border-amber-400/35 bg-amber-400/5 p-4 text-xs">
            <div className="font-mono text-amber-300 font-semibold uppercase tracking-wider mb-1">
              Recurring Anomaly: The &quot;80&quot; / ₹80 Lakhs Thread
            </div>
            <p className="font-serif text-foreground/85 leading-relaxed">
              In Case <code className="font-mono text-amber-300">04h</code> (Scene{' '}
              <code className="font-mono text-amber-300">S21</code>), Vincenzo Torretti and Marshal
              Bradley orchestrate an <strong className="text-foreground">₹80 lakhs</strong>{' '}
              manufactured bail bond as legal camouflage to walk Alpha out of US high-security
              custody while establishing the covert Nokia 2G satellite uplink back to India.
            </p>
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4 text-xs font-mono text-muted-foreground">
          <span>
            Displaying <span className="text-primary font-semibold">{filteredCases.length}</span> of{' '}
            {SPY_DOSSIER_CASES.length} classified case files
          </span>
          <span className="hidden sm:inline">Hover case headers to scramble-decrypt</span>
        </div>

        {/* 31-Case Grid */}
        {filteredCases.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-10 text-center">
            <p className="font-mono text-sm text-muted-foreground mb-3">
              No case dossiers match the active clearance filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setDecade('all');
                setArc('all');
                setMotifOnly(false);
                setQuery('');
              }}
              className="px-3.5 py-1.5 rounded bg-primary text-primary-foreground font-mono text-xs font-semibold"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {filteredCases.map(c => (
              <Link
                key={c.id}
                to={`/dossier/case/${c.id}`}
                className="group flex flex-col justify-between rounded-lg border border-border bg-card p-4 transition-all duration-200 hover:border-primary/45 hover:shadow-[0_0_24px_hsl(155,100%,50%,0.06)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-primary bg-primary/10 border border-primary/25 px-2 py-0.5 rounded uppercase">
                      CASE {c.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {c.has80Motif && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-300 border border-amber-400/30">
                          ₹80
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-accent/80 bg-muted px-1.5 py-0.5 rounded">
                        {c.year}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-muted-foreground mb-1.5 flex items-center justify-between">
                    <span>{c.date}</span>
                    <span>{c.arcKey}</span>
                  </div>

                  <h2 className="font-mono text-base font-bold text-wiki-heading group-hover:text-primary transition-colors mb-2 leading-snug">
                    <DecryptedText text={c.title} animateOn="hover" speed={25} />
                  </h2>

                  <p className="font-serif text-sm text-foreground/80 line-clamp-3 leading-relaxed mb-3">
                    {c.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-border/60 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span>{c.content.evidence.length} ev</span>
                    <span className="inline-flex items-center gap-1">
                      <Film className="h-3 w-3 text-primary/60" />
                      {c.visualSupport.keyFrames.length}
                    </span>
                    <span className="text-accent/70">{c.storyNode.id}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-primary opacity-75 group-hover:opacity-100 transition-opacity">
                    <span>Open</span>
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <CharacterDossierModal open={charactersOpen} onClose={handleCloseCharacters} />
    </div>
  );
}
