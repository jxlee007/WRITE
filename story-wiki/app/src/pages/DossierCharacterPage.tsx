import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  Unlock,
  ExternalLink,
  Image as ImageIcon,
  Terminal,
  Clock,
  Globe,
  Crosshair,
  Users,
} from 'lucide-react';
import {
  SPY_DOSSIER_CHARACTERS,
  dossierCharactersById,
  resolveSpyImageUrl,
} from '@/data/spy-dossier';
import { DecryptedText } from '@/components/dossier/DecryptedText';
import { RedactedText } from '@/components/dossier/RedactedSpan';

export default function DossierCharacterPage() {
  const { id } = useParams<{ id: string }>();
  const [declassifyAll, setDeclassifyAll] = useState(false);
  const [showPhoto, setShowPhoto] = useState(false);

  const char = id ? dossierCharactersById.get(id) : undefined;

  if (!char) {
    return (
      <div className="flex-1 min-w-0 flex justify-center">
        <div className="flex-1 max-w-4xl px-6 sm:px-10 py-12 text-center">
          <div className="rounded-lg border border-border bg-card p-8">
            <h1 className="font-mono text-2xl font-bold text-wiki-heading mb-2">
              404 // Operative File Missing
            </h1>
            <p className="font-serif text-sm text-muted-foreground mb-5">
              No operative dossier found for ID <code className="font-mono text-primary">{id}</code>.
            </p>
            <Link
              to="/dossier"
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-primary-foreground font-mono text-xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Classified Dossier</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const imageUrl = resolveSpyImageUrl(char.imageAsset);

  return (
    <div className="flex-1 min-w-0 flex justify-center">
      <div className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-10 min-w-0">
        {/* Top Breadcrumbs */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Link to="/dossier" className="inline-flex items-center gap-1 hover:text-primary">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dossier Hub</span>
            </Link>
            <span>/</span>
            <span>Operatives</span>
            <span>/</span>
            <span className="text-primary">{char.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDeclassifyAll(prev => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-mono text-xs border transition-colors ${
                declassifyAll
                  ? 'bg-primary/15 text-primary border-primary/50'
                  : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
              }`}
            >
              {declassifyAll ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              <span>{declassifyAll ? 'Re-Redact Bio' : 'Unredact All'}</span>
            </button>

            <Link
              to={`/wiki/${char.wikiSlug}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-mono text-xs bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
            >
              <span>Canonical Wiki Page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Hero Identity Card */}
        <section className="rounded-xl border border-primary/35 bg-card p-6 sm:p-8 mb-6">
          <div className="grid gap-6 md:grid-cols-3 items-start">
            {/* ASCII Portrait + Image Toggle */}
            <div className="rounded-lg border border-border bg-background/80 p-4 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-3 text-[10px] font-mono text-muted-foreground">
                <span className="text-primary uppercase">
                  {char.rosterGroup === 'core' ? 'CORE FILE' : '007 ENSEMBLE'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPhoto(prev => !prev)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border hover:border-primary/40 text-foreground/80 hover:text-primary transition-colors"
                >
                  {showPhoto ? <Terminal className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                  <span>{showPhoto ? 'ASCII View' : 'Visual Scan'}</span>
                </button>
              </div>

              {showPhoto ? (
                <img
                  src={imageUrl}
                  alt={char.name}
                  className="w-full h-44 object-cover rounded border border-primary/30 bg-muted"
                />
              ) : (
                <div className="w-full h-44 flex items-center justify-center rounded border border-primary/20 bg-card/80 px-3">
                  <pre className="font-mono text-sm leading-tight text-primary text-center select-none">
                    {char.face.join('\n')}
                  </pre>
                </div>
              )}

              <div className="mt-3 font-mono text-xs text-accent tracking-wider">{char.icon}</div>
            </div>

            {/* Bio & Metrics */}
            <div className="md:col-span-2">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/30 font-mono text-[11px] font-bold uppercase tracking-wider">
                  {char.profile.classification}
                </span>
              </div>

              <h1 className="font-mono text-2xl sm:text-3xl font-bold text-wiki-heading mb-1">
                <DecryptedText text={char.name} animateOn="view" />
              </h1>
              <p className="font-mono text-sm text-accent mb-4">{char.role}</p>

            <p className="font-serif text-base sm:text-[17px] text-foreground/90 leading-relaxed mb-5">
                <RedactedText text={char.profile.bio} forceReveal={declassifyAll} />
              </p>

              {/* Key Telemetry Grid */}
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div className="rounded border border-border bg-background/60 p-3">
                  <div className="flex items-center gap-1.5 font-mono text-muted-foreground mb-1">
                    <Clock className="h-3.5 w-3.5 text-primary/70" />
                    <span>Years Active</span>
                  </div>
                  <div className="font-mono text-foreground font-semibold">
                    <RedactedText text={char.profile.years} forceReveal={declassifyAll} />
                  </div>
                </div>

                <div className="rounded border border-border bg-background/60 p-3">
                  <div className="flex items-center gap-1.5 font-mono text-muted-foreground mb-1">
                    <Crosshair className="h-3.5 w-3.5 text-primary/70" />
                    <span>Operations</span>
                  </div>
                  <div className="font-mono text-foreground font-semibold">
                    <RedactedText text={char.profile.operations} forceReveal={declassifyAll} />
                  </div>
                </div>

                <div className="rounded border border-border bg-background/60 p-3">
                  <div className="flex items-center gap-1.5 font-mono text-muted-foreground mb-1">
                    <Globe className="h-3.5 w-3.5 text-primary/70" />
                    <span>Theaters</span>
                  </div>
                  <div className="font-mono text-foreground font-semibold">
                    <RedactedText text={char.profile.countries} forceReveal={declassifyAll} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Specialties & Operational Timeline */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-mono text-sm uppercase tracking-wider text-wiki-heading mb-3 pb-2 border-b border-border/60">
              Capabilities &amp; Specialties
            </h2>
            <ul className="space-y-2">
              {char.profile.specialties.map((spec, i) => (
                <li
                  key={i}
                  className="rounded border border-border/70 bg-background/60 px-3 py-2 font-mono text-xs text-foreground/90"
                >
                  <RedactedText text={spec} forceReveal={declassifyAll} />
                </li>
              ))}
            </ul>
          </section>

          <section className="md:col-span-2 rounded-lg border border-border bg-card p-5">
            <h2 className="font-mono text-sm uppercase tracking-wider text-wiki-heading mb-3 pb-2 border-b border-border/60">
              Operational Timeline
            </h2>
            <div className="space-y-4">
              {char.profile.timeline.map((item, i) => (
                <div key={i} className="relative pl-5 border-l border-primary/35">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_8px_hsl(155,100%,50%,0.7)]"
                  />
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-primary font-bold">{item.year}</span>
                    <span className="font-mono text-sm font-semibold text-foreground">
                      <RedactedText text={item.title} forceReveal={declassifyAll} />
                    </span>
                  </div>
                  <p className="font-serif text-sm sm:text-[15px] text-foreground/85 leading-relaxed">
                    <RedactedText text={item.desc} forceReveal={declassifyAll} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* All 12 Operatives Quick Switcher */}
        <section className="pt-5 border-t border-border">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span>Switch Operative File ({SPY_DOSSIER_CHARACTERS.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SPY_DOSSIER_CHARACTERS.map(other => (
              <Link
                key={other.id}
                to={`/dossier/character/${other.id}`}
                className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                  other.id === char.id
                    ? 'bg-primary text-primary-foreground border-primary font-semibold'
                    : 'bg-card border-border text-muted-foreground hover:text-primary hover:border-primary/40'
                }`}
              >
                {other.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
