import { Link } from 'react-router-dom';
import { ShieldAlert, FolderKanban, Users, LockOpen, FileText } from 'lucide-react';
import { DecryptedText } from '@/components/dossier/DecryptedText';
import { RedactedText } from '@/components/dossier/RedactedSpan';

interface SpyDossierPortalCardProps {
  variant: 'wiki' | 'script';
}

export function SpyDossierPortalCard({ variant }: SpyDossierPortalCardProps) {
  return (
    <div className="my-6 rounded-lg border border-primary/35 bg-card/90 backdrop-blur-sm p-5 shadow-[0_0_24px_hsl(155,100%,50%,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-primary bg-primary/10 border border-primary/25 px-2.5 py-1 rounded">
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Shadow Protocol // Interactive Field Dossier</span>
        </div>
        <span className="text-[11px] font-mono text-accent/80 uppercase tracking-wider">
          Clearance: 007 Archive
        </span>
      </div>

      <h2 className="font-mono text-lg sm:text-xl font-bold text-wiki-heading mb-2">
        <DecryptedText
          text="SHADES OF THE SHADOWS — CLASSIFIED CASE FILES"
          speed={30}
          animateOn="view"
        />
      </h2>

      <p className="font-serif text-sm sm:text-base text-foreground/85 leading-relaxed mb-4">
        Explore non-linear intelligence records linked to{' '}
        <RedactedText text="[[Subject Alpha (Code 007)]]" /> across 31 mission dossiers
        (<code className="font-mono text-xs text-primary">01a–06h</code>), 12 operative profiles,
        storyboard keyframes, interactive black-bar redactions, and the{' '}
        <RedactedText text="[[₹80 Lakhs]]" /> motif tracker.
      </p>

      <div className="flex flex-wrap gap-2 text-[11px] font-mono text-muted-foreground mb-4">
        <span className="px-2 py-0.5 rounded bg-muted/80 border border-border">31 Case Files</span>
        <span className="px-2 py-0.5 rounded bg-muted/80 border border-border">12 Operatives</span>
        <span className="px-2 py-0.5 rounded bg-muted/80 border border-border">39 Story Nodes</span>
        <span className="px-2 py-0.5 rounded bg-muted/80 border border-border">Click/Hover Unredact</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/dossier"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground font-mono text-xs font-semibold hover:bg-primary/90 transition-colors"
        >
          <FolderKanban className="h-3.5 w-3.5" />
          <span>Open Classified Dossier</span>
        </Link>

        <Link
          to="/dossier?characters=open"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-primary/30 bg-primary/5 text-primary font-mono text-xs hover:bg-primary/10 transition-colors"
        >
          <Users className="h-3.5 w-3.5" />
          <span>Browse 12 Operatives</span>
        </Link>

        {variant === 'wiki' ? (
          <Link
            to="/scripts/007-spy-treatment"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-border bg-muted/40 text-foreground/80 font-mono text-xs hover:text-primary hover:border-primary/30 transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>39-Scene Treatment</span>
          </Link>
        ) : (
          <Link
            to="/wiki/007-spy"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-border bg-muted/40 text-foreground/80 font-mono text-xs hover:text-primary hover:border-primary/30 transition-colors"
          >
            <LockOpen className="h-3.5 w-3.5" />
            <span>007 Wiki Overview</span>
          </Link>
        )}
      </div>
    </div>
  );
}
