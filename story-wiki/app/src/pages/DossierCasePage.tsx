import { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Lock,
  Unlock,
  Film,
  FileSearch,
  Users,
  CheckCircle2,
  GitBranch,
  BookOpen,
} from 'lucide-react';
import {
  SPY_DOSSIER_CASES,
  dossierCasesById,
  SPY_DOSSIER_CHARACTERS,
} from '@/data/spy-dossier';
import { DecryptedText } from '@/components/dossier/DecryptedText';
import { RedactedText } from '@/components/dossier/RedactedSpan';
import { CharacterDossierModal } from '@/components/dossier/CharacterDossierModal';

function formatCueLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, s => s.toUpperCase())
    .trim();
}

export default function DossierCasePage() {
  const { id } = useParams<{ id: string }>();
  const [declassifyAll, setDeclassifyAll] = useState(false);
  const [selectedEvidenceIdx, setSelectedEvidenceIdx] = useState<number>(0);
  const [charactersOpen, setCharactersOpen] = useState(false);

  const currentIdx = useMemo(
    () => SPY_DOSSIER_CASES.findIndex(c => c.id === id),
    [id],
  );
  const caseData = currentIdx >= 0 ? SPY_DOSSIER_CASES[currentIdx] : undefined;

  if (!caseData) {
    return (
      <div className="flex-1 min-w-0 flex justify-center">
        <div className="flex-1 max-w-4xl px-6 sm:px-10 py-12">
          <div className="rounded-lg border border-border bg-card p-8 text-center">
            <ShieldAlert className="h-10 w-10 text-destructive mx-auto mb-3" />
            <h1 className="font-mono text-2xl font-bold text-wiki-heading mb-2">
              404 // Case File Not Found
            </h1>
            <p className="font-serif text-sm text-muted-foreground mb-5">
              Case dossier <code className="font-mono text-primary">{id}</code> is either redacted
              or does not exist in the 007 Archive.
            </p>
            <Link
              to="/dossier"
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-primary-foreground font-mono text-xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Case Archive</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const prevCase = currentIdx > 0 ? SPY_DOSSIER_CASES[currentIdx - 1] : undefined;
  const nextCase =
    currentIdx < SPY_DOSSIER_CASES.length - 1 ? SPY_DOSSIER_CASES[currentIdx + 1] : undefined;

  const extraCueEntries = Object.entries(caseData.visualSupport.extraCues);

  return (
    <div className="flex-1 min-w-0 flex justify-center">
      <div className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-10 min-w-0">
        {/* Top Navigation & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Link to="/dossier" className="inline-flex items-center gap-1 hover:text-primary">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All 31 Cases</span>
            </Link>
            <span>/</span>
            <span className="text-primary uppercase">CASE {caseData.id}</span>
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
              <span>{declassifyAll ? 'Re-Redact Spans' : 'Unredact All'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCharactersOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-mono text-xs border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Operatives ({SPY_DOSSIER_CHARACTERS.length})</span>
            </button>

            <Link
              to={`/scripts/007-spy-treatment#scene-${caseData.proseSceneId}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-mono text-xs bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Read Scene {caseData.proseSceneId.toUpperCase()}</span>
            </Link>
          </div>
        </div>

        {/* Classified Case Banner */}
        <header className="rounded-xl border border-primary/35 bg-card p-6 sm:p-8 mb-6 shadow-[0_0_30px_hsl(155,100%,50%,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-destructive/15 text-destructive border border-destructive/30 font-mono text-[11px] font-bold uppercase tracking-widest">
                TOP SECRET // {caseData.id.toUpperCase()}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-muted text-accent font-mono text-[11px]">
                {caseData.arcLabel}
              </span>
              {caseData.has80Motif && (
                <span className="px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/35 font-mono text-[11px]">
                  ₹80 Motif
                </span>
              )}
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {caseData.date} · {caseData.readTime}
            </span>
          </div>

          <h1 className="font-mono text-2xl sm:text-3xl font-bold text-wiki-heading mb-3">
            <DecryptedText text={caseData.title} animateOn="view" />
          </h1>

          <p className="font-serif text-base text-foreground/85 leading-relaxed mb-4">
            <RedactedText text={caseData.summary} forceReveal={declassifyAll} />
          </p>

          <blockquote className="border-l-2 border-primary pl-4 py-1 font-serif italic text-muted-foreground text-sm sm:text-base">
            <RedactedText text={caseData.content.quote} forceReveal={declassifyAll} />
          </blockquote>

          <div className="flex flex-wrap gap-1.5 mt-4">
            {caseData.tags.map(tag => (
              <span
                key={tag}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted/70 border border-border text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
          </div>
        </header>

        {/* Two-Column Body: Mission Summary + Interactive Evidence */}
        <div className="grid gap-6 lg:grid-cols-5 mb-6">
          {/* Mission Summary (2 cols) */}
          <section className="lg:col-span-2 rounded-lg border border-border bg-card p-5">
            <h2 className="font-mono text-sm uppercase tracking-wider text-wiki-heading mb-3 pb-2 border-b border-border/60">
              Mission Summary
            </h2>
            <ul className="space-y-3 font-serif text-sm sm:text-[15px] text-foreground/90 leading-relaxed">
              {caseData.content.missionSummary.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono text-xs text-primary mt-0.5">0{i + 1}</span>
                  <span>
                    <RedactedText text={line} forceReveal={declassifyAll} />
                  </span>
                </li>
              ))}
            </ul>

            {/* Linked Story Node Interactive Elements */}
            {caseData.storyNode.interactiveElements.length > 0 && (
              <div className="mt-5 pt-4 border-t border-border/60">
                <h3 className="font-mono text-xs uppercase tracking-wider text-accent mb-2.5">
                  Story Node {caseData.storyNode.id} Artifacts
                </h3>
                <div className="space-y-2">
                  {caseData.storyNode.interactiveElements.map((el, i) => (
                    <div
                      key={i}
                      className="rounded border border-border/70 bg-background/60 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between font-mono mb-0.5">
                        <span className="text-foreground font-semibold">{el.label}</span>
                        <span className="text-[10px] text-primary uppercase">{el.type}</span>
                      </div>
                      {el.description && (
                        <p className="font-serif text-muted-foreground">{el.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Interactive Evidence Locker (3 cols) */}
          <section className="lg:col-span-3 rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/60">
              <h2 className="font-mono text-sm uppercase tracking-wider text-wiki-heading inline-flex items-center gap-2">
                <FileSearch className="h-4 w-4 text-primary" />
                <span>Collected Evidence ({caseData.content.evidence.length})</span>
              </h2>
              <span className="text-[11px] font-mono text-muted-foreground">
                Select card to inspect
              </span>
            </div>

            <div className="space-y-3">
              {caseData.content.evidence.map((ev, idx) => {
                const isSelected = selectedEvidenceIdx === idx;
                return (
                  <div
                    key={ev.title}
                    className={`rounded-lg border transition-all p-4 ${
                      isSelected
                        ? 'border-primary/50 bg-primary/5 shadow-[0_0_16px_hsl(155,100%,50%,0.05)]'
                        : 'border-border bg-background/50 hover:border-primary/30'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedEvidenceIdx(idx)}
                      className="w-full text-left flex items-center justify-between gap-2 mb-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-primary border border-primary/25">
                          EV-0{idx + 1}
                        </span>
                        <h3 className="font-mono text-sm font-semibold text-foreground">
                          {ev.title}
                        </h3>
                      </div>
                      <span className="font-mono text-[10px] text-accent">
                        {isSelected ? 'ACTIVE' : 'INSPECT'}
                      </span>
                    </button>

                    <p className="font-serif text-sm text-foreground/85 leading-relaxed mb-3">
                      <RedactedText text={ev.description} forceReveal={declassifyAll} />
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {ev.tags.map(tag => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-background border border-border text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Visual Support & Storyboard Keyframes */}
        <section className="rounded-lg border border-border bg-card p-5 sm:p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-2 border-b border-border/60">
            <h2 className="font-mono text-sm uppercase tracking-wider text-wiki-heading inline-flex items-center gap-2">
              <Film className="h-4 w-4 text-accent" />
              <span>Visual Direction & Storyboard Keyframes</span>
            </h2>
            <span className="font-mono text-xs text-primary">
              {caseData.visualSupport.primaryScene}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-5">
            {caseData.visualSupport.keyFrames.map((kf, idx) => (
              <div
                key={`${kf.timestamp}-${idx}`}
                className="rounded-md border border-border/80 bg-background/70 p-3.5"
              >
                <div className="flex items-center justify-between font-mono text-xs mb-1.5">
                  <span className="text-primary font-bold">{kf.timestamp}</span>
                  <span className="text-[10px] text-muted-foreground">BEAT 0{idx + 1}</span>
                </div>
                <p className="font-serif text-sm text-foreground/85 leading-relaxed">
                  {kf.description}
                </p>
              </div>
            ))}
          </div>

          {/* Static Assets & Extra Visual Cues */}
          <div className="grid gap-4 sm:grid-cols-2 pt-3 border-t border-border/60 text-xs">
            <div>
              <div className="font-mono uppercase tracking-wider text-muted-foreground mb-2">
                Visual Assets Referenced
              </div>
              <div className="flex flex-wrap gap-1.5">
                {caseData.visualSupport.staticAssets.map(asset => (
                  <span
                    key={asset}
                    className="font-mono text-[11px] px-2 py-0.5 rounded bg-muted border border-border text-foreground/90"
                  >
                    {asset}
                  </span>
                ))}
              </div>
            </div>

            {extraCueEntries.length > 0 && (
              <div>
                <div className="font-mono uppercase tracking-wider text-muted-foreground mb-2">
                  Director & UI Telemetry
                </div>
                <div className="space-y-1.5">
                  {extraCueEntries.map(([key, val]) => (
                    <div key={key} className="font-serif text-foreground/85">
                      <span className="font-mono text-accent">{formatCueLabel(key)}:</span>{' '}
                      {Array.isArray(val) ? val.join(', ') : val}
                    </div>
                  ))}
                  {caseData.storyNode.uxNotes && (
                    <div className="font-serif text-muted-foreground">
                      <span className="font-mono text-primary">UX Note:</span>{' '}
                      {caseData.storyNode.uxNotes}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Mission Outcome + Connected Cases */}
        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <section className="rounded-lg border border-primary/30 bg-card p-5">
            <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-border/60">
              <h2 className="font-mono text-sm uppercase tracking-wider text-wiki-heading inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>Operation Outcome</span>
              </h2>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/25 uppercase">
                {caseData.content.outcome.status}
              </span>
            </div>

            <p className="font-serif text-sm text-foreground/90 font-medium mb-3">
              <RedactedText
                text={caseData.content.outcome.statusDescription}
                forceReveal={declassifyAll}
              />
            </p>

            <ul className="space-y-2 font-serif text-sm text-muted-foreground list-disc pl-4 leading-relaxed">
              {caseData.content.outcome.details.map((d, i) => (
                <li key={i}>
                  <RedactedText text={d} forceReveal={declassifyAll} />
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-mono text-sm uppercase tracking-wider text-wiki-heading inline-flex items-center gap-2 mb-3 pb-2 border-b border-border/60 w-full">
              <GitBranch className="h-4 w-4 text-accent" />
              <span>Connected Case Files</span>
            </h2>

            {caseData.content.connections.length === 0 ? (
              <p className="font-serif text-sm text-muted-foreground italic">
                Terminal endpoint of the Shadow Protocol London arc — unresolved shadow flight
                cliffhanger. Continue via the{' '}
                <Link to="/wiki/007-spy" className="text-primary underline">
                  007: Spy Continue
                </Link>{' '}
                Turkey &amp; Pawha arcs.
              </p>
            ) : (
              <div className="space-y-2.5">
                {caseData.content.connections.map(conn => {
                  const target = dossierCasesById.get(conn.caseId);
                  return (
                    <Link
                      key={conn.caseId}
                      to={`/dossier/case/${conn.caseId}`}
                      className="block rounded border border-border bg-background/60 p-3 hover:border-primary/45 transition-colors"
                    >
                      <div className="flex items-center justify-between font-mono text-xs mb-1">
                        <span className="text-primary font-semibold">
                          CASE {conn.caseId.toUpperCase()} — {conn.title}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <p className="font-serif text-xs text-muted-foreground">
                        {conn.connection}
                        {target ? ` (${target.date})` : ''}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Sequential Footer Pagination */}
        <footer className="pt-5 border-t border-border flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          {prevCase ? (
            <Link
              to={`/dossier/case/${prevCase.id}`}
              className="inline-flex items-center gap-2 px-3 py-2 rounded border border-border bg-card hover:border-primary/40 hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>
                Prev: CASE {prevCase.id.toUpperCase()}
              </span>
            </Link>
          ) : (
            <span />
          )}

          {nextCase ? (
            <Link
              to={`/dossier/case/${nextCase.id}`}
              className="inline-flex items-center gap-2 px-3 py-2 rounded border border-border bg-card hover:border-primary/40 hover:text-primary transition-colors ml-auto"
            >
              <span>
                Next: CASE {nextCase.id.toUpperCase()}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              to="/dossier"
              className="inline-flex items-center gap-2 px-3 py-2 rounded border border-primary/40 bg-primary/10 text-primary ml-auto"
            >
              <span>Back to Dossier Hub</span>
            </Link>
          )}
        </footer>
      </div>

      <CharacterDossierModal open={charactersOpen} onClose={() => setCharactersOpen(false)} />
    </div>
  );
}
