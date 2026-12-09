import { Link } from 'react-router-dom';
import { Cpu, Users, MapPin, FileText, BookOpen } from 'lucide-react';
import { CivilGlitchText } from '@/components/civil/CivilGlitchText';
import { CIVIL_CHARACTERS } from '@/data/civil-system';

interface CivilPortalCardProps {
  variant: 'wiki' | 'script';
}

export function CivilPortalCard({ variant }: CivilPortalCardProps) {
  return (
    <div className="my-6 rounded-lg border border-accent/35 bg-card/90 backdrop-blur-sm p-5 shadow-[0_0_24px_hsl(180,100%,50%,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-accent bg-accent/10 border border-accent/25 px-2.5 py-1 rounded">
          <Cpu className="h-3.5 w-3.5" />
          <span>The Mesh (Kernel: CIVILNET) // Interactive Terminal</span>
        </div>
        <span className="text-[11px] font-mono text-amber-400/90 uppercase tracking-wider">
          Channel: #FOR-CRAZE
        </span>
      </div>

      <h2 className="font-mono text-lg sm:text-xl font-bold text-wiki-heading mb-2">
        CIVILNET — GOVERNANCE TERMINAL &amp; <CivilGlitchText text="ADMIRAL R" className="text-amber-400" /> ARCHIVE
      </h2>

      <p className="font-serif text-sm sm:text-base text-foreground/85 leading-relaxed mb-4">
        Launch the interactive companion system for <strong>Civil Ser-vant</strong> featuring the unified{' '}
        <span className="font-mono text-accent">{CIVIL_CHARACTERS.length}-operative</span> SVG card deck,
        Upstack/Downstack Decree simulator, 40-year Knowledge Base timeline, 4 branching endings, and Game Vision Document pillars.
      </p>

      <div className="flex flex-wrap gap-2 text-[11px] font-mono text-muted-foreground mb-4">
        <span className="px-2 py-0.5 rounded bg-muted/80 border border-border">
          {CIVIL_CHARACTERS.length} Unified Operatives
        </span>
        <span className="px-2 py-0.5 rounded bg-muted/80 border border-border">Decree Simulator</span>
        <span className="px-2 py-0.5 rounded bg-muted/80 border border-border">11 Timeline Eras</span>
        <span className="px-2 py-0.5 rounded bg-muted/80 border border-border">4 Endings + Glossary</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/civil"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground font-mono text-xs font-semibold hover:bg-primary/90 transition-colors"
        >
          <Cpu className="h-3.5 w-3.5" />
          <span>Enter The Mesh Terminal</span>
        </Link>

        <Link
          to="/civil?tab=characters"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-accent/35 bg-accent/5 text-accent font-mono text-xs hover:bg-accent/15 transition-colors"
        >
          <Users className="h-3.5 w-3.5" />
          <span>Browse {CIVIL_CHARACTERS.length} Operatives</span>
        </Link>

        <Link
          to="/civil?tab=locations"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-amber-400/30 bg-amber-400/5 text-amber-300 font-mono text-xs hover:bg-amber-400/15 transition-colors"
        >
          <MapPin className="h-3.5 w-3.5" />
          <span>Decree Simulator</span>
        </Link>

        {variant === 'wiki' ? (
          <Link
            to="/scripts/civil-ser-vant-pilot-script"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-border bg-muted/40 text-foreground/80 font-mono text-xs hover:text-primary hover:border-primary/30 transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Pilot Storyboard</span>
          </Link>
        ) : (
          <Link
            to="/wiki/civil-ser-vant"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-border bg-muted/40 text-foreground/80 font-mono text-xs hover:text-primary hover:border-primary/30 transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Civil Wiki Overview</span>
          </Link>
        )}
      </div>
    </div>
  );
}
